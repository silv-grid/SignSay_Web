package dev.signsay.app

import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import org.junit.Rule
import org.junit.Test

class LearningFlowTest {
    @get:Rule val compose = createAndroidComposeRule<MainActivity>()

    @Test fun searchOpenBookmarkAndReturn() {
        compose.onNodeWithText("Find a sign").performTextInput("Thank you")
        compose.onNodeWithText("1 lesson").assertExists()
        compose.onNodeWithContentDescription("Open Thank You").performClick()
        if (compose.onAllNodesWithText("Remove from saved").fetchSemanticsNodes().isNotEmpty()) {
            compose.onNodeWithText("Remove from saved").performScrollTo().performClick()
        }
        compose.onNodeWithText("Save for later").performScrollTo().performClick()
        compose.onNodeWithText("Remove from saved").assertExists()
        compose.onNodeWithText("I practiced this lesson").performScrollTo().assertIsOff().performClick().assertIsOn()
        compose.onNodeWithText("I practiced this lesson").performClick().assertIsOff()
        compose.onNodeWithContentDescription("Back").performClick()
        compose.onNodeWithText("Saved", useUnmergedTree = true).performClick()
        compose.onNodeWithText("Thank You").assertExists()
    }

    @Test fun settingsRejectsInsecureRemoteEndpoint() {
        compose.onNodeWithText("Settings", useUnmergedTree = true).performClick()
        compose.onNodeWithText("Service URL").performTextClearance()
        compose.onNodeWithText("Service URL").performTextInput("http://untrusted.example")
        compose.onNodeWithText("Save connection").performScrollTo().assertIsNotEnabled()
    }
}
