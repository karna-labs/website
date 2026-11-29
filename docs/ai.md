# KARNA AI

This page describes the assistant as it is built: what it can do, what it cannot, how its actions are checked, which model it uses, and its documented limits. It then walks through the intended flow of a request and marks which parts exist.

What is marked **Implemented** runs today in the emulator (QEMU). Nothing has yet run on a phone.

## What it is today

KARNA AI today is a small language model that runs on the device, behind one system service: `in.karna.assistant`. It answers in text and it can act. No question or answer leaves the device.

- **Service:** `in.karna.assistant` on the service bus. It runs as an unprivileged user of its own, with its own limited identity.
- **Engine:** llama.cpp's server, reachable only by the service.
- **Where you meet it:** the command bar on the home screen, and the Assistant app, which is a chat screen.

An app uses the assistant by calling the service, which needs the `assistant.use` permission. Conversations are kept per app; one app never sees what another asked.

## What it can do

### Three kinds of command

| Command | Examples |
|---|---|
| Open an app | "Open the clock", `ಗಡಿಯಾರ ತೆರೆಯಿರಿ`, `घड़ी खोलो` |
| Change the theme | "Dark mode", "make it dark", `ಗಾಢ ಥೀಮ್` |
| Change the language | "Change the language to Kannada", `भाषा तमिल करो` |

Commands are recognised by plain rules, without the model. They are instant, and they work on a device that has no model at all.

A command may be worded in any of the 23 languages of the system, in that language's own script, whatever language the system is set to. The reply to a command is given in the language the system is set to. The reply to a language switch is in the new language.

### Answers in English

Everything that is not a command goes to the model: questions, conversation, and requests phrased too loosely for the rules. The model converses in English only. Text in another script that is not a command gets a fixed reply, in the system language, saying that questions are answered only in English.

### What it returns

An app that calls `ask` receives the reply, the action that was taken if any, and an error if the action was refused:

```json
{ "type": "open_app", "app": "in.karna.clock", "name": "Clock" }
```

```json
{ "type": "set_theme", "value": "light" }
```

```json
{ "type": "set_language", "value": "kn" }
```

## What it cannot do

- It cannot do anything outside those three kinds of action. It cannot send a message, read a file, make a call or change any other setting.
- It has no voice. There is no audio on the device.
- It does not remember anything between restarts, and only the last few messages of a conversation are kept.
- It does not answer questions in Kannada, Hindi or any other Indian language.
- It is not a source of facts. Its general knowledge is thin and it can be confidently wrong.
- It does not stream. A reply arrives all at once, an answer from the model takes a few seconds, and the service handles one request at a time.

## How an action is carried out

The model is treated as untrusted. It never touches the system.

1. **It can only produce a structured answer.** While the model generates, the engine constrains its output to an action, a target and a text. The action is one of four values (`none`, `open_app`, `set_theme`, `set_language`), and the target is an installed app, a theme or a language. It cannot name anything else.
2. **The service validates the answer anyway.** An action whose target does not fit, or an app that is not installed, becomes a plain reply with no action.
3. **The action goes through the bus.** The service calls the app manager or the settings service under the assistant's own identity. The broker checks each call exactly as it checks an app's.
4. **A refusal is reported.** If the bus refuses a call, the person is told. It is not hidden.

The assistant's identity holds three permissions: to provide its own service, to launch apps, and to write settings. The assistant cannot do what that identity is not allowed to do, whatever the model outputs. See [security.md](security.md#a-permission-check-on-every-call).

Letting the assistant do more means changing three things together: its list of actions, the code that carries an action out, and the permissions in its identity.

> The principle: the assistant never performs a privileged action silently. Every system action passes through the same permission boundary as an app's.

## The model

The default model is Qwen2.5 0.5B Instruct, quantised to 4 bits: a 470 MB file under the Apache-2.0 licence. It was chosen because it is small enough to answer in 2 to 4 seconds on the virtual device's processor.

The model can be swapped. `./core/scripts/fetch-model.sh` downloads the default into `core/out/models`, and the image build installs what it finds there. Any GGUF chat model placed in `core/out/models` is used instead; if there are several, the first by name is used.

A larger model, Gemma 3 1B, was tried on the device with the same requests. In English it was as accurate as the default and two to three times slower. In Kannada it was not usable. Conversation in Indian languages will take a model several times larger, which belongs with real hardware, or a model trained for Indian languages.

## Documented limits

- **Draft vocabularies.** The command words for Bodo, Dogri, Kashmiri, Konkani, Maithili, Manipuri, Sanskrit, Santali and Sindhi are drafts that speakers have not checked. Other ways of wording a command in these languages will often be missed.
- **Loose requests outside English.** A request phrased loosely in a language other than English is not understood: the rules do not match it, and the model is not asked.
- **Wrong matches.** Anything after a listed word is taken for an ending, so a longer word that begins with an app's or a language's name can be mistaken for it.
- **Short sentences that are not requests** can be taken for a command, in every language.
- **A single word for dark or light** switches the theme, even where the word has other meanings.

## The flow of a request

The intended flow is: a person speaks, touches or types; KARNA AI works out the intent, using context and memory; a permission engine decides whether the action is allowed; the action is carried out through the system's APIs; and the person sees the result.

| Step | Status | Today |
|---|---|---|
| Text input | **Implemented** | The command bar on the home screen and the Assistant app. |
| Touch input | **Implemented** | The home screen shows example requests as chips; tapping one asks it. |
| Voice input and output | **Planned** | Needs audio, which the device does not have. |
| Intent | **Implemented** | For three kinds of command, by rule in every language of the system, and by the model in English. |
| Context | **Planned** | The assistant knows which apps are installed and which language is set. It knows nothing else about what is on screen or what the person is doing. |
| Memory | **Planned** | Only the last few messages of a conversation are kept, and none across restarts. |
| Permission check | **Implemented** | The bus checks every call the assistant makes against its identity. |
| System APIs: apps and settings | **Implemented** | Launching an app, setting the theme, setting the language. |
| System APIs: messages | **Planned** | The system has no messaging. |
| System APIs: files through the assistant | **Planned** | The assistant's identity holds no files permission. |
| Vision | **Planned** | Not started. |
| Conversation in Indian languages | **Planned** | See [The model](#the-model). |
