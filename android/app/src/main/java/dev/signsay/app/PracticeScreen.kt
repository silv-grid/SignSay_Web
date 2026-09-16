package dev.signsay.app

import android.Manifest
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Matrix
import android.os.SystemClock
import android.util.Base64
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.camera.core.CameraSelector
import androidx.camera.core.ImageAnalysis
import androidx.camera.core.Preview
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.view.PreviewView
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import java.io.ByteArrayOutputStream
import java.util.concurrent.Executors

@Composable
fun PracticeScreen(lesson: Lesson, endpoint: String, token: String, onSettings: () -> Unit) {
    val context = LocalContext.current
    val lifecycle = LocalLifecycleOwner.current
    var permission by remember { mutableStateOf(ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) }
    var denied by remember { mutableStateOf(false) }
    val askPermission = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { permission = it; denied = !it }
    var recording by remember { mutableStateOf(false) }
    var countdown by remember { mutableIntStateOf(0) }
    var frames by remember { mutableStateOf<List<String>>(emptyList()) }
    var result by remember { mutableStateOf<Recognition?>(null) }
    var error by remember { mutableStateOf<String?>(null) }
    var sending by remember { mutableStateOf(false) }
    var sendJob by remember { mutableStateOf<Job?>(null) }
    var cameraReady by remember { mutableStateOf(false) }
    var captured by remember { mutableIntStateOf(0) }
    val scope = rememberCoroutineScope()
    val service = remember { RecognitionService() }
    DisposableEffect(lifecycle) {
        val observer = LifecycleEventObserver { _, event -> if (event == Lifecycle.Event.ON_STOP) {
            sendJob?.cancel(); recording = false; countdown = 0; frames = emptyList(); captured = 0
        } }
        lifecycle.lifecycle.addObserver(observer)
        onDispose { lifecycle.lifecycle.removeObserver(observer) }
    }
    LaunchedEffect(countdown) { if (countdown > 0) { delay(1000); if (countdown == 1) { countdown = 0; recording = true } else countdown-- } }
    LaunchedEffect(recording) { if (recording) { delay(8000); if (recording) { recording = false; error = "The camera could not capture a complete clip. Try again in better light." } } }
    Column(Modifier.widthIn(max = 760.dp).fillMaxSize().verticalScroll(rememberScrollState()).padding(24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Text("Try ${lesson.label.lowercase()}", style = MaterialTheme.typography.headlineMedium)
        Text("Keep your face and both hands in view. After the countdown, sign once over three seconds. Your preview is mirrored, but the submitted clip is not.")
        if (endpoint.isBlank()) {
            Text("Add a recognition server in Settings to send an attempt. The lesson library remains available offline.")
            Button(onClick = onSettings) { Text("Set up recognition") }
        } else Text("Send to: $endpoint", style = MaterialTheme.typography.bodySmall)
        if (!permission) {
            Text(if (denied) "Camera access was not granted. You can allow it in Android app settings or keep learning without the camera." else "Allow camera access to record an attempt. Nothing is sent until you choose to send it.")
            Button(onClick = { askPermission.launch(Manifest.permission.CAMERA) }) { Text("Allow camera") }
        } else {
            CameraPreview(recording, onReady = { cameraReady = it }, onFrameCount = { captured = it }, onClip = { frames = it; recording = false },
                onError = { error = it; recording = false }, modifier = Modifier.fillMaxWidth().aspectRatio(3f / 4f).heightIn(max = 420.dp))
            if (countdown > 0) Text("Ready in $countdown", style = MaterialTheme.typography.headlineMedium)
            if (recording) { LinearProgressIndicator(progress = { captured / 30f }, modifier = Modifier.fillMaxWidth()); Text("Recording · $captured of 30 frames") }
            if (frames.isEmpty()) Button(onClick = { error = null; result = null; captured = 0; countdown = 3 },
                enabled = cameraReady && !recording && countdown == 0 && !sending, modifier = Modifier.fillMaxWidth()) { Text(if (recording) "Recording…" else "Record three-second attempt") }
            if (frames.isNotEmpty() && !sending) {
                Text("Your clip is ready. Sending shares 30 camera frames with your configured server, including your face and surroundings.")
                Button(onClick = { sending = true; error = null
                    sendJob = scope.launch {
                        try { result = service.predict(endpoint, token, lesson.label, frames) }
                        catch (cancelled: CancellationException) { throw cancelled }
                        catch (_: java.io.IOException) { error = "Could not reach the service. Check your connection and server URL, then retry." }
                        catch (failure: Exception) { error = failure.message ?: "Could not read the prediction. Try again." }
                        finally { sending = false; frames = emptyList() }
                    }
                }, enabled = endpoint.isNotBlank(), modifier = Modifier.fillMaxWidth()) { Text("Send for suggestions") }
                OutlinedButton(onClick = { frames = emptyList(); captured = 0 }, modifier = Modifier.fillMaxWidth()) { Text("Discard clip") }
            }
        }
        if (sending) { LinearProgressIndicator(Modifier.fillMaxWidth()); Text("Reading your attempt… This may take a moment.") }
        error?.let { Text(it, color = MaterialTheme.colorScheme.error) }
        result?.let { prediction ->
            HorizontalDivider()
            Text(if (prediction.noHands || prediction.candidates.isEmpty()) "No clear hand detection" else "Model suggestions", style = MaterialTheme.typography.titleLarge)
            if (prediction.noHands) Text("Move back until both hands are visible, use even lighting, and try again.")
            prediction.candidates.forEach { candidate -> Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text(candidate.label, Modifier.weight(1f)); Text("${(candidate.confidence * 100).toInt()}%", style = MaterialTheme.typography.labelLarge)
            } }
            Text("These scores describe the model's guesses. Even a high score can be wrong. Compare your movement with the demonstration; no lesson is marked practiced automatically.", style = MaterialTheme.typography.bodyMedium)
        }
    }
}

@Composable
private fun CameraPreview(recording: Boolean, onReady: (Boolean) -> Unit, onFrameCount: (Int) -> Unit,
                          onClip: (List<String>) -> Unit, onError: (String) -> Unit, modifier: Modifier) {
    val context = LocalContext.current
    val owner = LocalLifecycleOwner.current
    val preview = remember { PreviewView(context).apply { implementationMode = PreviewView.ImplementationMode.COMPATIBLE } }
    val currentRecording by rememberUpdatedState(recording)
    val ready by rememberUpdatedState(onReady)
    val clip by rememberUpdatedState(onClip)
    val count by rememberUpdatedState(onFrameCount)
    val failure by rememberUpdatedState(onError)
    AndroidView(factory = { preview }, modifier = modifier)
    DisposableEffect(owner) {
        val executor = Executors.newSingleThreadExecutor()
        val main = ContextCompat.getMainExecutor(context)
        val future = ProcessCameraProvider.getInstance(context)
        var provider: ProcessCameraProvider? = null
        var analysis: ImageAnalysis? = null
        var cameraPreview: Preview? = null
        var disposed = false
        val frames = ArrayList<String>(30)
        var lastFrame = 0L
        var complete = false
        val stopObserver = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_STOP && !executor.isShutdown) {
                executor.execute { frames.clear(); lastFrame = 0; complete = false }
            }
        }
        owner.lifecycle.addObserver(stopObserver)
        future.addListener({
            if (!disposed) try {
                provider = future.get()
                val camera = provider!!
                if (!camera.hasCamera(CameraSelector.DEFAULT_FRONT_CAMERA)) { failure("No front camera is available. Use the reference lessons on this device.") }
                else {
                    cameraPreview = Preview.Builder().build().also { it.setSurfaceProvider(preview.surfaceProvider) }
                    analysis = ImageAnalysis.Builder().setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST)
                        .setOutputImageFormat(ImageAnalysis.OUTPUT_IMAGE_FORMAT_RGBA_8888).build().also { stream ->
                        stream.setAnalyzer(executor) { proxy ->
                            try {
                                if (!currentRecording) { frames.clear(); lastFrame = 0; complete = false }
                                else if (!complete && SystemClock.elapsedRealtime() - lastFrame >= 100) {
                                    lastFrame = SystemClock.elapsedRealtime()
                                    val plane = proxy.planes[0]
                                    val paddedWidth = plane.rowStride / plane.pixelStride
                                    val padded = Bitmap.createBitmap(paddedWidth, proxy.height, Bitmap.Config.ARGB_8888)
                                    plane.buffer.rewind(); padded.copyPixelsFromBuffer(plane.buffer)
                                    val oriented = Bitmap.createBitmap(padded, 0, 0, proxy.width, proxy.height,
                                        Matrix().apply { postRotate(proxy.imageInfo.rotationDegrees.toFloat()) }, true)
                                    val scale = minOf(640f / oriented.width, 480f / oriented.height, 1f)
                                    val small = Bitmap.createScaledBitmap(oriented, (oriented.width * scale).toInt(), (oriented.height * scale).toInt(), true)
                                    val bytes = ByteArrayOutputStream().use { output -> small.compress(Bitmap.CompressFormat.JPEG, 80, output); output.toByteArray() }
                                    if (small !== oriented) small.recycle()
                                    if (oriented !== padded) oriented.recycle()
                                    padded.recycle()
                                    frames.add(Base64.encodeToString(bytes, Base64.NO_WRAP))
                                    val size = frames.size
                                    main.execute { if (!disposed) count(size) }
                                    if (size == 30) { complete = true; val captured = frames.toList(); frames.clear(); main.execute { if (!disposed && currentRecording) clip(captured) } }
                                }
                            } catch (_: Exception) { complete = true; main.execute { if (!disposed) failure("Camera capture failed. Leave practice and open it again to retry.") } }
                            finally { proxy.close() }
                        }
                    }
                    camera.bindToLifecycle(owner, CameraSelector.DEFAULT_FRONT_CAMERA, cameraPreview, analysis)
                    ready(true)
                }
            } catch (_: Exception) { failure("Could not open the camera. Close other camera apps, then reopen practice.") }
        }, main)
        onDispose { disposed = true; ready(false); analysis?.clearAnalyzer();
            owner.lifecycle.removeObserver(stopObserver)
            listOfNotNull(cameraPreview, analysis).takeIf { it.isNotEmpty() }?.let { provider?.unbind(*it.toTypedArray()) }
            executor.execute { frames.clear() }
            executor.shutdown()
        }
    }
}
