package dev.signsay.app

import android.os.Bundle
import android.graphics.BitmapFactory
import android.widget.MediaController
import android.widget.VideoView
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.Image
import androidx.compose.foundation.clickable
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.automirrored.outlined.MenuBook
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.Alignment
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import java.io.File

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent { SignSayTheme { SignSayApp() } }
    }
}

@Composable
fun SignSayTheme(content: @Composable () -> Unit) {
    val colors = if (isSystemInDarkTheme()) darkColorScheme(
        primary = Color(0xFF90D5AD), onPrimary = Color(0xFF003922), primaryContainer = Color(0xFF165137),
        onPrimaryContainer = Color(0xFFACF2C8), surface = Color(0xFF101510), onSurface = Color(0xFFE0E5DD),
        background = Color(0xFF101510), onBackground = Color(0xFFE0E5DD),
        surfaceContainer = Color(0xFF1C251E), surfaceContainerLow = Color(0xFF172019),
        surfaceVariant = Color(0xFF3B473E), onSurfaceVariant = Color(0xFFBDCABE), outline = Color(0xFF88978C), outlineVariant = Color(0xFF3B473E),
        secondaryContainer = Color(0xFF3D4C40), onSecondaryContainer = Color(0xFFD5E8D6)
    ) else lightColorScheme(
        primary = Color(0xFF246340), onPrimary = Color.White, primaryContainer = Color(0xFFB5F1C9),
        onPrimaryContainer = Color(0xFF082A19), surface = Color(0xFFF7F9F2), onSurface = Color(0xFF18211A),
        background = Color(0xFFF7F9F2), onBackground = Color(0xFF18211A),
        surfaceContainer = Color(0xFFE9EFE4), surfaceContainerLow = Color(0xFFF1F5EC),
        surfaceVariant = Color(0xFFDCE5D9), onSurfaceVariant = Color(0xFF414C43), outline = Color(0xFF717E73), outlineVariant = Color(0xFFC0CCBE),
        secondaryContainer = Color(0xFFDCEADA), onSecondaryContainer = Color(0xFF203525)
    )
    MaterialTheme(colorScheme = colors, content = content)
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SignSayApp() {
    val context = LocalContext.current
    val lessons = remember { readLessons(context) }
    val store = remember { LessonStore(context) }
    var saved by remember { mutableStateOf(store.saved()) }
    var practiced by remember { mutableStateOf(store.practiced()) }
    var destination by rememberSaveable { mutableIntStateOf(0) }
    var selectedId by rememberSaveable { mutableStateOf<String?>(null) }
    var practice by rememberSaveable { mutableStateOf(false) }
    var endpoint by remember { mutableStateOf(store.endpoint()) }
    // Tokens stay in memory and are deliberately not saved to disk or a saved-state Bundle.
    var token by remember { mutableStateOf("") }
    val selected = lessons.find { it.id == selectedId }
    val back = { if (practice) practice = false else selectedId = null }
    BackHandler(enabled = selected != null) { back() }
    fun toggleSaved(lesson: Lesson) {
        saved = if (lesson.id in saved) saved - lesson.id else saved + lesson.id
        store.putSet("saved", saved)
    }
    val names = listOf("Learn", "Saved", "Settings")
    val icons = listOf(Icons.AutoMirrored.Outlined.MenuBook, Icons.Outlined.BookmarkBorder, Icons.Outlined.Settings)
    BoxWithConstraints(Modifier.fillMaxSize()) {
        val wide = maxWidth >= 600.dp
        Scaffold(
            topBar = { TopAppBar(title = { Text(if (practice) "Camera practice" else selected?.title ?: if (destination == 0) "SignSay" else names[destination]) },
                navigationIcon = { if (selected != null) IconButton(onClick = back) { Icon(Icons.AutoMirrored.Outlined.ArrowBack, "Back") } }) },
            bottomBar = { if (!wide && selected == null) NavigationBar {
                names.forEachIndexed { index, name -> NavigationBarItem(selected = destination == index,
                    onClick = { destination = index }, icon = { Icon(icons[index], null) }, label = { Text(name, style = MaterialTheme.typography.labelSmall, maxLines = 1, textAlign = TextAlign.Center) }) }
            } }
        ) { padding ->
            Row(Modifier.padding(padding).fillMaxSize()) {
                if (wide && selected == null) NavigationRail {
                    names.forEachIndexed { index, name -> NavigationRailItem(selected = destination == index,
                        onClick = { destination = index }, icon = { Icon(icons[index], null) }, label = { Text(name) }) }
                }
                Box(Modifier.weight(1f).fillMaxHeight(), contentAlignment = Alignment.TopCenter) {
                    when {
                        selected != null && practice -> PracticeScreen(selected, endpoint, token, onSettings = {
                            practice = false; selectedId = null; destination = 2
                        })
                        selected != null -> LessonDetail(selected, selected.id in saved, selected.id in practiced,
                            { toggleSaved(selected) }, {
                                practiced = if (selected.id in practiced) practiced - selected.id else practiced + selected.id
                                store.putSet("practiced", practiced)
                            }, { practice = true })
                        destination == 2 -> SettingsScreen(endpoint, token, onSave = { url, access ->
                            endpoint = url.trim().trimEnd('/'); token = access.trim(); store.configure(endpoint)
                        }, onClear = { store.clearProgress(); saved = emptySet(); practiced = emptySet() })
                        else -> LibraryScreen(lessons, saved, practiced, destination == 1,
                            onOpen = { selectedId = it.id }, onSave = { toggleSaved(it) })
                    }
                }
            }
        }
    }
}

@Composable
private fun LibraryScreen(lessons: List<Lesson>, saved: Set<String>, practiced: Set<String>, savedOnly: Boolean,
                          onOpen: (Lesson) -> Unit, onSave: (Lesson) -> Unit) {
    var query by rememberSaveable(savedOnly) { mutableStateOf("") }
    var category by rememberSaveable(savedOnly) { mutableStateOf<String?>(null) }
    val matches = filterLessons(lessons, query, category, if (savedOnly) saved else null)
    LazyColumn(Modifier.widthIn(max = 850.dp).fillMaxSize(), contentPadding = PaddingValues(bottom = 24.dp)) {
        item {
            Column(Modifier.padding(horizontal = 24.dp, vertical = 16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text(if (savedOnly) "Your practice list" else "A little practice.\nA new way to connect.", style = MaterialTheme.typography.headlineLarge)
                Text(if (savedOnly) "Keep the signs you want to return to." else "Learn Filipino Sign Language with alphabet references and word demonstrations. All lessons work offline.", style = MaterialTheme.typography.bodyLarge)
                if (practiced.isNotEmpty()) Text("${practiced.size} of ${lessons.size} lessons marked practiced", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.primary)
                OutlinedTextField(query, { query = it }, Modifier.fillMaxWidth(), label = { Text("Find a sign") },
                    leadingIcon = { Icon(Icons.Outlined.Search, null) }, singleLine = true,
                    trailingIcon = { if (query.isNotEmpty()) IconButton(onClick = { query = "" }) { Icon(Icons.Outlined.Close, "Clear search") } })
            }
        }
        item { LazyRow(contentPadding = PaddingValues(horizontal = 24.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            item { FilterChip(category == null, { category = null }, label = { Text("All signs") }) }
            items(lessons.map { it.category }.distinct()) { group -> FilterChip(category == group, { category = group }, label = { Text(group) }) }
        } }
        item { Text("${matches.size} ${if (matches.size == 1) "lesson" else "lessons"}", Modifier.padding(horizontal = 24.dp, vertical = 16.dp), style = MaterialTheme.typography.labelLarge) }
        if (matches.isEmpty()) item {
            Column(Modifier.padding(24.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(if (savedOnly && saved.isEmpty()) "Make room for your next sign." else "No signs found", style = MaterialTheme.typography.titleLarge)
                Text(if (savedOnly && saved.isEmpty()) "Use the bookmark beside a lesson to keep it here." else "Try a shorter search or choose All signs.")
            }
        }
        items(matches, key = { it.id }) { lesson ->
            ListItem(headlineContent = { Text(lesson.title) }, supportingContent = { Text(lesson.category + if (lesson.id in practiced) " · Practiced" else "") },
                leadingContent = { IconButton(onClick = { onOpen(lesson) }) { Icon(if (lesson.video.isNotEmpty()) Icons.Outlined.PlayCircle else Icons.Outlined.Abc, "Open ${lesson.title}") } },
                trailingContent = { IconButton(onClick = { onSave(lesson) }) {
                    Icon(if (lesson.id in saved) Icons.Outlined.Bookmark else Icons.Outlined.BookmarkBorder,
                        if (lesson.id in saved) "Remove ${lesson.title} from saved" else "Save ${lesson.title}")
                } }, modifier = Modifier.clickable { onOpen(lesson) })
            HorizontalDivider(Modifier.padding(horizontal = 24.dp), color = MaterialTheme.colorScheme.outlineVariant)
        }
    }
}

@Composable
private fun LessonDetail(lesson: Lesson, saved: Boolean, practiced: Boolean, onSave: () -> Unit, onPractice: () -> Unit, onCamera: () -> Unit) {
    val context = LocalContext.current
    Column(Modifier.widthIn(max = 760.dp).fillMaxSize().verticalScroll(rememberScrollState()).padding(24.dp), verticalArrangement = Arrangement.spacedBy(20.dp)) {
        Text(lesson.category, style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.primary)
        if (lesson.image.isNotEmpty()) {
            val bitmap = remember(lesson.id) { context.assets.open(lesson.image).use { BitmapFactory.decodeStream(it) }.asImageBitmap() }
            Image(bitmap, "Reference hand position for ${lesson.label}", Modifier.fillMaxWidth().heightIn(max = 300.dp).aspectRatio(1.3f), contentScale = ContentScale.Fit)
        } else LessonVideo(lesson)
        Text(lesson.description, style = MaterialTheme.typography.bodyLarge)
        Text("Watch the whole movement, then try it at your own pace. Facial expression and body position are part of signing too.", style = MaterialTheme.typography.bodyMedium)
        OutlinedButton(onClick = onSave, modifier = Modifier.fillMaxWidth()) { Icon(if (saved) Icons.Outlined.Bookmark else Icons.Outlined.BookmarkBorder, null); Spacer(Modifier.width(8.dp)); Text(if (saved) "Remove from saved" else "Save for later") }
        Row(Modifier.fillMaxWidth().heightIn(min = 48.dp).toggleable(value = practiced, role = Role.Checkbox, onValueChange = { onPractice() }),
            verticalAlignment = Alignment.CenterVertically) { Checkbox(practiced, null); Spacer(Modifier.width(12.dp)); Text("I practiced this lesson", Modifier.weight(1f)) }
        if (lesson.recognition) Button(onClick = onCamera, modifier = Modifier.fillMaxWidth()) { Icon(Icons.Outlined.CameraAlt, null); Spacer(Modifier.width(8.dp)); Text("Try camera practice") }
        Text(if (lesson.recognition) "Camera practice uses an optional recognition server. Its experimental suggestions are not a proficiency assessment." else "Alphabet lessons are visual references. The current word-recognition model does not assess individual letters.", style = MaterialTheme.typography.bodySmall)
    }
}

@Composable
private fun LessonVideo(lesson: Lesson) {
    val context = LocalContext.current
    var error by remember(lesson.id) { mutableStateOf(false) }
    var view by remember(lesson.id) { mutableStateOf<VideoView?>(null) }
    val file = remember(lesson.id) {
        File(context.cacheDir, "lesson-${lesson.id}.mov").also { target ->
            if (!target.exists()) context.assets.open(lesson.video).use { input -> target.outputStream().use { input.copyTo(it) } }
        }
    }
    DisposableEffect(lesson.id) { onDispose { view?.stopPlayback() } }
    if (error) Text("This device could not play this reference video. You can still read the lesson and try another sign.", color = MaterialTheme.colorScheme.error)
    else AndroidView(factory = { ctx -> VideoView(ctx).apply {
        view = this
        setMediaController(MediaController(ctx).also { it.setAnchorView(this) })
        setVideoPath(file.absolutePath)
        setOnPreparedListener { seekTo(1) }
        setOnErrorListener { _, _, _ -> error = true; true }
    } }, modifier = Modifier.fillMaxWidth().aspectRatio(4f / 3f))
    if (!error) FilledTonalButton(onClick = { view?.seekTo(0); view?.start() }, modifier = Modifier.fillMaxWidth()) { Icon(Icons.Outlined.PlayArrow, null); Spacer(Modifier.width(8.dp)); Text("Play demonstration") }
}

@Composable
private fun SettingsScreen(endpoint: String, token: String, onSave: (String, String) -> Unit, onClear: () -> Unit) {
    val uriHandler = LocalUriHandler.current
    var url by remember(endpoint) { mutableStateOf(endpoint) }
    var access by remember(token) { mutableStateOf(token) }
    var message by remember { mutableStateOf("") }
    var confirmClear by remember { mutableStateOf(false) }
    val valid = url.isBlank() || validEndpoint(url, BuildConfig.DEBUG)
    Column(Modifier.widthIn(max = 760.dp).fillMaxSize().verticalScroll(rememberScrollState()).imePadding().padding(24.dp), verticalArrangement = Arrangement.spacedBy(20.dp)) {
        Text("Learning stays on your device.", style = MaterialTheme.typography.headlineMedium)
        Text("Lessons, bookmarks and your practice checklist work without an account. Camera recognition is optional.")
        HorizontalDivider()
        Text("Recognition service", style = MaterialTheme.typography.titleLarge)
        Text("Connect your SignSay server. A clip is sent only when you choose Send for suggestions. Use a server you trust; frames include your face and surroundings.")
        OutlinedTextField(url, { url = it; message = "" }, Modifier.fillMaxWidth(), label = { Text("Service URL") }, placeholder = { Text("https://your-service.example") },
            isError = !valid, supportingText = { if (!valid) Text("Enter an HTTPS URL without a query, fragment or password.") }, singleLine = true)
        OutlinedTextField(access, { access = it; message = "" }, Modifier.fillMaxWidth(), label = { Text("Access token, if required") }, visualTransformation = PasswordVisualTransformation(), singleLine = true)
        Text("The URL is stored on this device. The token lasts for this app session only. Camera frames are held in memory until sent or discarded. The SignSay server uses MediaPipe, which can send performance and usage metrics to Google; its landmark processing does not send input images to Google.", style = MaterialTheme.typography.bodySmall)
        Button(onClick = { onSave(url, access); message = "Settings saved" }, enabled = valid, modifier = Modifier.fillMaxWidth()) { Text("Save connection") }
        if (message.isNotEmpty()) Text(message, color = MaterialTheme.colorScheme.primary)
        HorizontalDivider()
        Text("Your practice history", style = MaterialTheme.typography.titleLarge)
        Text("Practiced means you checked off a lesson yourself. It is not a model score or a certificate.")
        OutlinedButton(onClick = { confirmClear = true }) { Text("Clear bookmarks and practice history") }
        HorizontalDivider()
        Text("About SignSay", style = MaterialTheme.typography.titleLarge)
        Text("A student project for exploring Filipino Sign Language. The app includes 27 alphabet references and 105 word demonstrations from the SignSay learning library. Learn from Deaf educators and fluent signers for language instruction.")
        Text("The bundled model matched 60 of 105 reference demonstrations in a local diagnostic. Five incorrect predictions scored above 75%. These demonstrations are not an independent evaluation set.", style = MaterialTheme.typography.bodySmall)
        Text("Source and learning references", style = MaterialTheme.typography.titleMedium)
        Text("Original learning media and word labels are retained from the SignSay project. See the repository's source notes for dataset references and contributor credits.", style = MaterialTheme.typography.bodySmall)
        TextButton(onClick = { uriHandler.openUri("https://data.mendeley.com/datasets/48y2y99mb9/2") }) { Text("FSL 105 word demonstrations") }
        TextButton(onClick = { uriHandler.openUri("https://universe.roboflow.com/thesis-lbbal/in-the-wild-fsl-alphabet-dataset") }) { Text("Alphabet learning source") }
    }
    if (confirmClear) AlertDialog(onDismissRequest = { confirmClear = false }, title = { Text("Clear your practice history?") },
        text = { Text("This removes all bookmarks and practiced marks from this device. Lessons and connection settings remain available.") },
        confirmButton = { TextButton(onClick = { onClear(); confirmClear = false; message = "Bookmarks and practice history cleared" }) { Text("Clear history") } },
        dismissButton = { TextButton(onClick = { confirmClear = false }) { Text("Keep history") } })
}
