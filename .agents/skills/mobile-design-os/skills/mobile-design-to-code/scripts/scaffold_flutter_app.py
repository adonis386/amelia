#!/usr/bin/env python3
"""Generate a small Flutter behavior scaffold from a validated code handoff."""

import argparse
import json
import re
import subprocess
import sys
import textwrap
from pathlib import Path


ROOT = Path(__file__).resolve().parents[3]
VALIDATOR = Path(__file__).resolve().with_name("validate_code_handoff.py")


def dart_string(value):
    return json.dumps(str(value), ensure_ascii=False)


def project_slug(product_name):
    slug = re.sub(r"[^a-z0-9]+", "_", product_name.lower()).strip("_") or "mobile_app"
    if slug[0].isdigit():
        slug = f"app_{slug}"
    return slug


def load_handoff(path):
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    result = subprocess.run([sys.executable, str(VALIDATOR), str(path)], text=True, capture_output=True)
    if result.returncode:
        raise ValueError(result.stdout + result.stderr)
    meta = data["meta"]
    if meta.get("framework") != "Flutter":
        raise ValueError("This scaffold helper supports Flutter only; the handoff names another framework.")
    return data


def write(path, content):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(textwrap.dedent(content).lstrip(), encoding="utf-8")


def make_contract(handoff):
    meta = handoff["meta"]
    scope = handoff["scope"]
    screens = [item["sourceScreenId"] for item in handoff["screenBindings"]]
    components = [item["designComponentId"] for item in handoff["componentBindings"]]
    tokens = [item["designTokenId"] for item in handoff["tokenBindings"]]
    return f'''\
// Generated from the validated Mobile Design OS handoff.
class DesignContract {{
  static const productName = {dart_string(meta["productName"])};
  static const framework = {dart_string(meta["framework"])};
  static const frameworkSelectionSource = {dart_string(meta["frameworkSelectionSource"])};
  static const buildEntry = {dart_string(scope["buildEntry"])};
  static const screenIds = <String>{json.dumps(screens, ensure_ascii=False)};
  static const componentIds = <String>{json.dumps(components, ensure_ascii=False)};
  static const tokenIds = <String>{json.dumps(tokens, ensure_ascii=False)};
}}
'''


def make_theme():
    return '''\
import 'package:flutter/material.dart';

ThemeData buildAppTheme() {
  const canvas = Color(0xFFF5F0E8);
  const ink = Color(0xFF292521);
  const rust = Color(0xFF9B4A2D);
  final scheme = ColorScheme.fromSeed(
    seedColor: rust,
    brightness: Brightness.light,
    surface: canvas,
  );
  return ThemeData(
    useMaterial3: true,
    colorScheme: scheme,
    scaffoldBackgroundColor: canvas,
    appBarTheme: const AppBarTheme(
      backgroundColor: canvas,
      foregroundColor: ink,
      elevation: 0,
      centerTitle: false,
    ),
    textTheme: const TextTheme(
      headlineMedium: TextStyle(color: ink, fontWeight: FontWeight.w700),
      titleLarge: TextStyle(color: ink, fontWeight: FontWeight.w700),
      bodyLarge: TextStyle(color: ink, height: 1.45),
      bodyMedium: TextStyle(color: Color(0xFF665E56), height: 1.4),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: Color(0xFFFFFCF7),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.all(Radius.circular(16)),
        borderSide: BorderSide(color: Color(0xFFD8CEC2)),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.all(Radius.circular(16)),
        borderSide: BorderSide(color: Color(0xFFD8CEC2)),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.all(Radius.circular(16)),
        borderSide: BorderSide(color: rust, width: 2),
      ),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        minimumSize: const Size.fromHeight(52),
        backgroundColor: rust,
        foregroundColor: Colors.white,
      ),
    ),
  );
}
'''


def make_app():
    return '''\
import 'package:flutter/material.dart';

import 'design_contract.dart';
import 'theme/app_theme.dart';

class SavedPage {
  SavedPage({required this.id, required this.text, DateTime? createdAt})
      : createdAt = createdAt ?? DateTime.now();

  final String id;
  final String text;
  final DateTime createdAt;

  String get title {
    final firstLine = text.trim().split('\\n').first.trim();
    if (firstLine.isEmpty) return 'Untitled page';
    return firstLine.length > 32 ? '${firstLine.substring(0, 32)}…' : firstLine;
  }
}

class EditorResult {
  const EditorResult({required this.text, this.pageId});

  final String text;
  final String? pageId;
}

class MarginApp extends StatefulWidget {
  const MarginApp({super.key});

  @override
  State<MarginApp> createState() => _MarginAppState();
}

class _MarginAppState extends State<MarginApp> {
  final GlobalKey<NavigatorState> _navigatorKey = GlobalKey<NavigatorState>();
  final List<SavedPage> _pages = <SavedPage>[];
  String _draft = '';
  int _selectedIndex = 0;

  Future<void> _openEditor({SavedPage? page}) async {
    final navigator = _navigatorKey.currentState;
    if (navigator == null) return;
    final result = await navigator.push<EditorResult>(
      MaterialPageRoute<EditorResult>(
        builder: (context) => EditorPage(
          initialText: page?.text ?? _draft,
          pageId: page?.id,
          onDraftChanged: (value) => setState(() => _draft = value),
        ),
      ),
    );
    if (!mounted || result == null || result.text.trim().isEmpty) return;
    setState(() {
      _draft = result.text;
      final existingIndex = _pages.indexWhere((item) => item.id == result.pageId);
      final saved = SavedPage(
        id: result.pageId ?? DateTime.now().microsecondsSinceEpoch.toString(),
        text: result.text,
      );
      if (existingIndex == -1) {
        _pages.insert(0, saved);
      } else {
        _pages[existingIndex] = saved;
      }
    });
  }

  void _deletePage(SavedPage page) {
    setState(() {
      _pages.removeWhere((item) => item.id == page.id);
    });
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      navigatorKey: _navigatorKey,
      debugShowCheckedModeBanner: false,
      title: DesignContract.productName,
      theme: buildAppTheme(),
      home: Scaffold(
        body: SafeArea(
          child: IndexedStack(
            index: _selectedIndex,
            children: <Widget>[
              TodayScreen(
                productName: DesignContract.productName,
                pages: _pages,
                onStart: () => _openEditor(),
                onOpenLatest: _pages.isEmpty ? null : () => _openEditor(page: _pages.first),
                onOpenVolume: () => setState(() => _selectedIndex = 1),
              ),
              VolumeScreen(
                pages: _pages,
                onOpen: (page) => _openEditor(page: page),
                onDelete: _deletePage,
              ),
            ],
          ),
        ),
        bottomNavigationBar: NavigationBar(
          selectedIndex: _selectedIndex,
          onDestinationSelected: (index) => setState(() => _selectedIndex = index),
          destinations: const <NavigationDestination>[
            NavigationDestination(icon: Icon(Icons.today_outlined), selectedIcon: Icon(Icons.today), label: 'Today'),
            NavigationDestination(icon: Icon(Icons.menu_book_outlined), selectedIcon: Icon(Icons.menu_book), label: 'Volume'),
          ],
        ),
      ),
    );
  }
}

class TodayScreen extends StatelessWidget {
  const TodayScreen({
    required this.productName,
    required this.pages,
    required this.onStart,
    required this.onOpenLatest,
    required this.onOpenVolume,
    super.key,
  });

  final String productName;
  final List<SavedPage> pages;
  final VoidCallback onStart;
  final VoidCallback? onOpenLatest;
  final VoidCallback onOpenVolume;

  @override
  Widget build(BuildContext context) {
    final latest = pages.isEmpty ? null : pages.first;
    return ListView(
      padding: const EdgeInsets.fromLTRB(24, 32, 24, 40),
      children: <Widget>[
        Text('Today', style: Theme.of(context).textTheme.bodyMedium),
        const SizedBox(height: 8),
        Text(productName, style: Theme.of(context).textTheme.headlineMedium),
        const SizedBox(height: 12),
        const Text('One honest page is enough for today.'),
        const SizedBox(height: 28),
        if (latest == null)
          const StateNotice(
            title: 'Begin with one page',
            message: 'Your writing stays in this prototype until a persistence adapter is connected.',
          )
        else
          Card(
            margin: EdgeInsets.zero,
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  const Text('Latest page', style: TextStyle(fontWeight: FontWeight.w700)),
                  const SizedBox(height: 10),
                  Text(latest.title, style: Theme.of(context).textTheme.titleLarge),
                  const SizedBox(height: 8),
                  Text(latest.text, maxLines: 4, overflow: TextOverflow.ellipsis),
                  const SizedBox(height: 16),
                  Align(
                    alignment: Alignment.centerLeft,
                    child: TextButton(onPressed: onOpenLatest, child: const Text('Resume page')),
                  ),
                ],
              ),
            ),
          ),
        const SizedBox(height: 24),
        FilledButton.icon(onPressed: onStart, icon: const Icon(Icons.edit_outlined), label: const Text('Start a page')),
        const SizedBox(height: 12),
        OutlinedButton.icon(onPressed: onOpenVolume, icon: const Icon(Icons.menu_book_outlined), label: const Text('Open volume')),
      ],
    );
  }
}

class VolumeScreen extends StatelessWidget {
  const VolumeScreen({required this.pages, required this.onOpen, required this.onDelete, super.key});

  final List<SavedPage> pages;
  final ValueChanged<SavedPage> onOpen;
  final ValueChanged<SavedPage> onDelete;

  Future<void> _confirmDelete(BuildContext context, SavedPage page) async {
    final shouldDelete = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete this page?'),
        content: const Text('This prototype cannot recover a deleted page.'),
        actions: <Widget>[
          TextButton(onPressed: () => Navigator.pop(context, false), child: const Text('Keep page')),
          FilledButton(onPressed: () => Navigator.pop(context, true), child: const Text('Delete')),
        ],
      ),
    );
    if (shouldDelete == true) onDelete(page);
  }

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(24, 32, 24, 40),
      children: <Widget>[
        Text('Volume', style: Theme.of(context).textTheme.headlineMedium),
        const SizedBox(height: 8),
        Text('${pages.length} ${pages.length == 1 ? 'page' : 'pages'} saved in this session.'),
        const SizedBox(height: 24),
        if (pages.isEmpty)
          const StateNotice(title: 'Nothing here yet', message: 'Saved pages will collect here after the first successful save.')
        else
          ...pages.map(
            (page) => Card(
              margin: const EdgeInsets.only(bottom: 12),
              child: ListTile(
                onTap: () => onOpen(page),
                title: Text(page.title),
                subtitle: Text(page.text, maxLines: 2, overflow: TextOverflow.ellipsis),
                trailing: IconButton(
                  tooltip: 'Delete ${page.title}',
                  onPressed: () => _confirmDelete(context, page),
                  icon: const Icon(Icons.delete_outline),
                ),
              ),
            ),
          ),
      ],
    );
  }
}

class EditorPage extends StatefulWidget {
  const EditorPage({required this.initialText, required this.onDraftChanged, this.pageId, super.key});

  final String initialText;
  final String? pageId;
  final ValueChanged<String> onDraftChanged;

  @override
  State<EditorPage> createState() => _EditorPageState();
}

class _EditorPageState extends State<EditorPage> {
  late final TextEditingController _controller;
  bool _simulateSaveFailure = false;
  bool _saving = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _controller = TextEditingController(text: widget.initialText);
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    final value = _controller.text.trim();
    if (value.isEmpty) {
      setState(() => _error = 'Write a few words before saving.');
      return;
    }
    setState(() {
      _saving = true;
      _error = null;
    });
    await Future<void>.delayed(const Duration(milliseconds: 180));
    if (!mounted) return;
    if (_simulateSaveFailure) {
      setState(() {
        _saving = false;
        _error = 'Could not save yet. Your draft is still here; retry when ready.';
      });
      return;
    }
    Navigator.of(context).pop(EditorResult(text: value, pageId: widget.pageId));
  }

  @override
  Widget build(BuildContext context) {
    final title = widget.pageId == null ? 'New page' : 'Edit page';
    return Scaffold(
      appBar: AppBar(
        title: Text(title),
        actions: <Widget>[
          IconButton(onPressed: _saving ? null : _save, tooltip: 'Save page', icon: const Icon(Icons.check)),
        ],
      ),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.fromLTRB(24, 8, 24, 40),
          children: <Widget>[
            Semantics(
              liveRegion: true,
              label: _error == null ? 'Draft ready' : 'Save failed; draft retained',
              child: _error == null
                  ? const SizedBox.shrink()
                  : Card(
                      color: const Color(0xFFFFE8D9),
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: <Widget>[
                            const Icon(Icons.warning_amber_rounded),
                            const SizedBox(width: 12),
                            Expanded(child: Text(_error!)),
                          ],
                        ),
                      ),
                    ),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _controller,
              onChanged: widget.onDraftChanged,
              autofocus: false,
              keyboardType: TextInputType.multiline,
              textCapitalization: TextCapitalization.sentences,
              minLines: 12,
              maxLines: null,
              decoration: const InputDecoration(labelText: 'Page text', hintText: 'What is true today?'),
            ),
            const SizedBox(height: 8),
            SwitchListTile(
              contentPadding: EdgeInsets.zero,
              value: _simulateSaveFailure,
              onChanged: _saving ? null : (value) => setState(() => _simulateSaveFailure = value),
              title: const Text('Simulate save failure'),
              subtitle: const Text('Keeps the draft visible so recovery can be checked.'),
            ),
            const SizedBox(height: 16),
            FilledButton.icon(
              onPressed: _saving ? null : _save,
              icon: _saving ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white)) : const Icon(Icons.save_outlined),
              label: Text(_saving ? 'Saving…' : 'Save page'),
            ),
          ],
        ),
      ),
    );
  }
}

class StateNotice extends StatelessWidget {
  const StateNotice({required this.title, required this.message, super.key});

  final String title;
  final String message;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      container: true,
      label: '$title. $message',
      child: Card(
        margin: EdgeInsets.zero,
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              const Icon(Icons.auto_stories_outlined),
              const SizedBox(height: 12),
              Text(title, style: Theme.of(context).textTheme.titleLarge),
              const SizedBox(height: 8),
              Text(message),
            ],
          ),
        ),
      ),
    );
  }
}
'''


def make_test():
    return '''\
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:__PROJECT_SLUG__/app.dart';

void main() {
  testWidgets('failed save keeps the draft visible', (tester) async {
    await tester.pumpWidget(const MarginApp());
    await tester.tap(find.text('Start a page'));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField), 'A draft that must remain available.');
    await tester.tap(find.byType(SwitchListTile));
    await tester.tap(find.text('Save page'));
    await tester.pump(const Duration(milliseconds: 220));

    expect(find.textContaining('Could not save yet'), findsOneWidget);
    expect(find.textContaining('A draft that must remain available.'), findsOneWidget);
  });

  testWidgets('successful save appears in the volume', (tester) async {
    await tester.pumpWidget(const MarginApp());
    await tester.tap(find.text('Start a page'));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField), 'A saved page.');
    await tester.tap(find.text('Save page'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Volume'));
    await tester.pump();

    expect(find.text('1 page saved in this session.'), findsOneWidget);
    expect(find.text('A saved page.'), findsWidgets);
  });
}
'''.replace('__PROJECT_SLUG__', project_slug_placeholder)


project_slug_placeholder = '__PROJECT_SLUG__'


def make_pubspec(project_name):
    return f'''\
name: {project_name}
description: Generated Flutter behavior scaffold from Mobile Design OS.
publish_to: none
version: 0.1.0

environment:
  sdk: ">=3.0.0 <4.0.0"

dependencies:
  flutter:
    sdk: flutter

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^5.0.0

flutter:
  uses-material-design: true
'''


def make_readme(handoff_path, product_name, source_only):
    creation = "source-only files" if source_only else "a Flutter project plus generated source"
    return f'''\
# {product_name} Flutter scaffold

Generated from `{handoff_path}` using the project-default Flutter path.

This is {creation} for the core flow and recovery seam. It keeps draft data in memory and intentionally does not claim production persistence, notifications, permissions, lifecycle restoration, or device accessibility evidence.

Run:

```sh
flutter analyze
flutter test
flutter run
```

The design contract is preserved in `lib/design_contract.dart`.
'''


def generate(handoff_path, output, source_only=False):
    handoff = load_handoff(handoff_path)
    product_name = handoff["meta"]["productName"]
    slug = project_slug(product_name)
    output = Path(output).resolve()
    if output.exists() and any(output.iterdir()):
        raise ValueError(f"output directory is not empty: {output}")
    output.mkdir(parents=True, exist_ok=True)

    if not source_only:
        command = ["flutter", "create", "--empty", "--platforms=ios,android", "--project-name", slug, str(output)]
        subprocess.run(command, check=True, cwd=output.parent)
    else:
        write(output / "pubspec.yaml", make_pubspec(slug))
        write(output / "analysis_options.yaml", "include: package:flutter_lints/flutter.yaml\n")

    write(output / "lib/design_contract.dart", make_contract(handoff))
    write(output / "lib/theme/app_theme.dart", make_theme())
    write(output / "lib/app.dart", make_app())
    write(
        output / "lib/main.dart",
        "import 'package:flutter/material.dart';\n\nimport 'app.dart';\n\nvoid main() {\n  runApp(const MarginApp());\n}\n",
    )
    write(output / "test/widget_test.dart", make_test().replace(project_slug_placeholder, slug))
    write(output / "README.md", make_readme(Path(handoff_path).resolve(), product_name, source_only))
    report = {
        "schemaVersion": "0.1.0",
        "productName": product_name,
        "framework": "Flutter",
        "frameworkSelectionSource": handoff["meta"]["frameworkSelectionSource"],
        "sourceHandoff": str(Path(handoff_path).resolve()),
        "generatedFiles": ["lib/main.dart", "lib/app.dart", "lib/design_contract.dart", "lib/theme/app_theme.dart", "test/widget_test.dart"],
        "projectCreation": "source-only" if source_only else "flutter-create",
        "verification": {"flutterAnalyze": "not-run", "flutterTest": "not-run", "deviceChecks": "not-run"},
        "evidenceBoundary": "Runnable scaffold only; production persistence, platform integrations, and device evidence remain open.",
    }
    write(output / "scaffold-report.json", json.dumps(report, ensure_ascii=False, indent=2) + "\n")
    print(f"BUILT: {output} (Flutter scaffold for {product_name})")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--handoff", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--source-only", action="store_true", help="Write source and contract files without invoking flutter create")
    args = parser.parse_args()
    try:
        generate(args.handoff, args.output, source_only=args.source_only)
    except (OSError, ValueError, json.JSONDecodeError, subprocess.CalledProcessError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
