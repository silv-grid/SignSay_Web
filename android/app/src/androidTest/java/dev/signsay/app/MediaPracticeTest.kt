package dev.signsay.app

import android.graphics.BitmapFactory
import android.util.Base64
import android.view.View
import android.view.ViewGroup
import android.widget.VideoView
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.test.platform.app.InstrumentationRegistry
import okhttp3.mockwebserver.MockResponse
import okhttp3.mockwebserver.MockWebServer
import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Rule
import org.junit.Test
import java.util.concurrent.TimeUnit

class MediaPracticeTest {
    @get:Rule val compose = createAndroidComposeRule<MainActivity>()

    private fun videoIn(view: View): VideoView? {
        if (view is VideoView) return view
        if (view is ViewGroup) for (index in 0 until view.childCount) {
            videoIn(view.getChildAt(index))?.let { return it }
        }
        return null
    }

    @Test fun localVideoPlaysAndCameraSubmitsThirtyFrames() {
        InstrumentationRegistry.getInstrumentation().uiAutomation.executeShellCommand(
            "pm grant dev.signsay.app android.permission.CAMERA"
        ).close()
        MockWebServer().use { server ->
            server.start()
            server.enqueue(MockResponse().setHeader("Content-Type", "application/json").setBody(
                """{"expectedSign":"THANK YOU","all_predictions":[{"label":"THANK YOU","confidence":0.81}]}"""
            ))
            compose.onNodeWithText("Settings", useUnmergedTree = true).performClick()
            compose.onNodeWithText("Service URL").performTextClearance()
            compose.onNodeWithText("Service URL").performTextInput("http://127.0.0.1:${server.port}")
            compose.onNodeWithText("Save connection").performScrollTo().performClick()
            compose.onNodeWithText("Learn", useUnmergedTree = true).performClick()
            compose.onNodeWithText("Find a sign").performTextInput("Thank you")
            compose.onNodeWithContentDescription("Open Thank You").performClick()
            compose.onNodeWithText("Play demonstration").performScrollTo().performClick()
            compose.waitUntil(timeoutMillis = 15000) {
                var playing = false
                compose.runOnUiThread {
                    val video = videoIn(compose.activity.window.decorView)
                    playing = video != null && video.duration > 0 && video.currentPosition > 100
                }
                playing
            }
            compose.onNodeWithText("Try camera practice").performScrollTo().performClick()
            compose.waitUntil(timeoutMillis = 15000) {
                compose.onAllNodesWithText("Record three-second attempt").fetchSemanticsNodes().isNotEmpty()
            }
            compose.onNodeWithText("Record three-second attempt").performScrollTo()
            compose.waitUntil(timeoutMillis = 15000) {
                try { compose.onNodeWithText("Record three-second attempt").assertIsEnabled(); true }
                catch (_: AssertionError) { false }
            }
            compose.onNodeWithText("Record three-second attempt").performClick()
            compose.waitUntil(timeoutMillis = 20000) {
                compose.onAllNodesWithText("Send for suggestions").fetchSemanticsNodes().isNotEmpty()
            }
            assertEquals("No upload before explicit Send", 0, server.requestCount)
            compose.onNodeWithText("Send for suggestions").performScrollTo().performClick()
            compose.waitUntil(timeoutMillis = 15000) {
                compose.onAllNodesWithText("Model suggestions").fetchSemanticsNodes().isNotEmpty()
            }
            val request = server.takeRequest(5, TimeUnit.SECONDS) ?: error("No recognition request")
            assertEquals("/predict", request.path)
            val payload = JSONObject(request.body.readUtf8())
            assertEquals("THANK YOU", payload.getString("expectedSign"))
            val frames = payload.getJSONArray("frames")
            assertEquals(30, frames.length())
            for (index in 0 until frames.length()) {
                val bytes = Base64.decode(frames.getString(index), Base64.DEFAULT)
                val bitmap = BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
                assertNotNull("Frame $index is a JPEG", bitmap)
                assertTrue(bitmap.width <= 640 && bitmap.height <= 480)
                bitmap.recycle()
            }
            compose.onNodeWithContentDescription("Back").performClick()
            compose.onNode(isToggleable()).assertIsOff()
        }
    }
}
