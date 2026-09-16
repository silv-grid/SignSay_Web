package dev.signsay.app

import kotlinx.coroutines.suspendCancellableCoroutine
import okhttp3.Call
import okhttp3.Callback
import okhttp3.Response
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID
import java.util.concurrent.TimeUnit
import java.io.IOException
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException

data class Candidate(val label: String, val confidence: Double)
data class Recognition(val candidates: List<Candidate>, val noHands: Boolean)

class RecognitionService {
    private val client = OkHttpClient.Builder().followRedirects(false).followSslRedirects(false)
        .connectTimeout(10, TimeUnit.SECONDS).readTimeout(90, TimeUnit.SECONDS).callTimeout(100, TimeUnit.SECONDS).build()

    suspend fun predict(endpoint: String, token: String, label: String, frames: List<String>): Recognition {
        require(validEndpoint(endpoint, BuildConfig.DEBUG)) { "Use an HTTPS recognition service URL." }
        require(frames.size == 30) { "The clip was interrupted. Record a new attempt." }
        val data = JSONObject().put("frames", JSONArray(frames)).put("expectedSign", label)
            .put("sessionId", UUID.randomUUID().toString()).toString()
        require(data.toByteArray().size <= 8 * 1024 * 1024) { "This clip is too large. Record another attempt." }
        val request = Request.Builder().url(endpoint.trimEnd('/') + "/predict")
            .post(data.toRequestBody("application/json".toMediaType()))
        if (token.isNotBlank()) request.header("Authorization", "Bearer ${token.trim()}")
        return suspendCancellableCoroutine { continuation ->
            val call = client.newCall(request.build())
            continuation.invokeOnCancellation { call.cancel() }
            call.enqueue(object : Callback {
                override fun onFailure(call: Call, failure: IOException) {
                    if (continuation.isActive) continuation.resumeWithException(failure)
                }
                override fun onResponse(call: Call, response: Response) {
                    try {
                        val prediction = response.use { parseResponse(it, label) }
                        if (continuation.isActive) continuation.resume(prediction)
                    } catch (failure: Exception) {
                        if (continuation.isActive) continuation.resumeWithException(failure)
                    }
                }
            })
        }
    }

    private fun parseResponse(response: Response, label: String): Recognition {
            if (!response.isSuccessful) throw IllegalStateException(when(response.code) {
                401, 403 -> "The service did not accept access. Check your token in Settings."
                429 -> "The service is busy. Wait a moment and try again."
                503 -> "The recognition model is unavailable. Check the service and try again."
                else -> "The service could not read this attempt (${response.code}). Check Settings or try again."
            })
            val body = response.body ?: throw IllegalStateException("The service returned an empty response.")
            val source = body.source()
            source.request(65537)
            val raw = source.buffer.readByteArray(minOf(source.buffer.size, 65537))
            require(raw.size <= 65536) { "The service returned an oversized response." }
            val result = JSONObject(String(raw, Charsets.UTF_8))
            require(result.getString("expectedSign") == label) { "The response did not match this lesson." }
            val candidates = result.getJSONArray("all_predictions")
            return Recognition(List(minOf(candidates.length(), 5)) { index -> candidates.getJSONObject(index).let {
                val confidence = it.getDouble("confidence")
                require(confidence.isFinite() && confidence in 0.0..1.0) { "The service returned invalid scores." }
                Candidate(it.getString("label").take(80), confidence)
            } }, result.optString("reason") == "no_hands")
    }
}
