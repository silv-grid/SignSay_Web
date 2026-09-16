package dev.signsay.app

import org.junit.Assert.*
import org.junit.Test

class LessonsTest {
    private val lessons = listOf(
        Lesson("0", "HELLO", "Hello", "", "Greetings", true, "0.MOV", ""),
        Lesson("1", "THANK YOU", "Thank you", "", "Greetings", true, "1.MOV", ""),
        Lesson("letter-A", "A", "Letter A", "", "Alphabet", false, "", "a.jpg")
    )

    @Test fun searchCombinesCategoryAndSavedFilter() {
        assertEquals(listOf("1"), filterLessons(lessons, " thank ", "Greetings", setOf("1", "letter-A")).map { it.id })
        assertTrue(filterLessons(lessons, "hello", "Alphabet").isEmpty())
        assertTrue(filterLessons(lessons, "", null, emptySet()).isEmpty())
        assertEquals(3, filterLessons(lessons, "", null).size)
    }

    @Test fun releaseRequiresTlsAndRejectsCredentialUrls() {
        assertTrue(validEndpoint("https://signs.example/api", false))
        listOf("http://signs.example", "http://127.0.0.1:10000", "https://me:secret@signs.example", "https://signs.example?token=x", "https://signs.example/#x", "not-a-url").forEach {
            assertFalse(it, validEndpoint(it, false))
        }
    }

    @Test fun debugOnlyAllowsNamedLocalHttpHosts() {
        assertTrue(validEndpoint("http://10.0.2.2:10000", true))
        assertTrue(validEndpoint("http://127.0.0.1:10000", true))
        assertFalse(validEndpoint("http://10.0.2.2.evil.example", true))
        assertFalse(validEndpoint("http://192.168.1.5:10000", true))
    }
}
