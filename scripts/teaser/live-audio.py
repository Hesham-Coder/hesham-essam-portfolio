"""Render the live Pixel show's bilingual soundtracks.

From the repository root, install edge-tts and put Node and FFmpeg on PATH.
Run python scripts/teaser/live-audio.py. Optional --takes PATH reuses earlier
voice takes in that directory. Only the dialogue is sent to Edge TTS.
"""

from array import array
import argparse
import asyncio
import hashlib
import json
from pathlib import Path
import math
import random
import re
import subprocess
import sys
import tempfile


SCRIPT = Path(__file__).resolve()
OUTPUT = SCRIPT.parents[2] / "public" / "media" / "show"
# Finished performances, one per line. pixel-voice.mjs records them; Edge fills in for a language without them.
PERFORMANCES = SCRIPT.parent / "assets" / "voice"
DURATION = 75
SAMPLE_RATE = 48_000
FPS = 25
VOICES = {"ar": "ar-EG-ShakirNeural", "en": "en-US-AndrewMultilingualNeural"}

# Time, Arabic performance text, English performance text.
DIALOGUE = (
    (1.60, "أَهُو، وِصِلْ!", "There you are!"),
    (3.45, "إِسْتَنَّى شُوَيَّه، أَنَا مُسَيْطِرْ!", "Wait! I've got this!"),
    (6.95, "مَحَدِّشْ شَافْنِي، صَحّ؟", "Nobody saw that, right?"),
    (9.30, "أهلاً! أنا بيكسل، مُسَاعِد هِشَام.", "Hey, I’m Pixel, Hesham Essam’s assistant."),
    (12.60, "هُوَّ بِيْبَرْمِج، وأَنَا بَسَاعْدَك تِوْصَل لِلِّي مِحْتَاجُه.", "He writes the code. I help you find your way."),
    (15.60, "ودَهْ، هَنْسِيبُه لِلآخِرْ.", "This one? Let’s save it for last."),
    (19.10, "لَوْ عَايِزْ تِحْجِزْ عَنْد الدُّكْتُور، هَتِبْدَأ مِنِين؟", "Need a doctor’s appointment? Where do you start?"),
    (23.15, "تْشُوف الخَدَمَات، تِخْتَار اللِّي مِحْتَاجُه، وتِبْعَتْ طَلَب الحَجْز.", "Explore the services, pick one, and request a visit."),
    (28.05, "وَكُلّ دَا مِن تِلِيفُونَك!", "All from your phone!"),
    (32.60, "أَمَّا هِنَا، فَالمَوْضُوع مُخْتَلِف شُوَيَّة.", "This one's a little different."),
    (35.70, "كَابِرْ مَصْر بِيْسَاعِد النَّاس تِفْهَم أَكْتَر عَن الوِقَايَة مِن السَّرَطَان والكَشْف المُبَكِّر.", "Caper Egypt helps people learn about cancer prevention and early detection."),
    (40.35, "عَشَان كِدَا، خَلِّينَا الوُصُول لِلمَعْلُومَات سَهْلْ.", "That’s why the information needs to be easy to find."),
    (43.60, "فَاكِرْ إِنّ المَوْقِعْ شُوَيَّة صَفَحَاتْ وَخَلَاصْ؟", "Think it’s just a few pages?"),
    (46.92, "وَرَا كُلّ ضَغْطَة فِيه شُغْل كْتِير، وهِشَام بِيْرَبَّط كُلّ دَا بِبَعْضُه.", "A lot happens behind every click. Hesham brings it all together."),
    (54.70, "فَاكِر المَلَفّ اللِّي خَبِّيتُه مِنَّك فِي الأَوِّل؟", "Remember that folder I hid earlier?"),
    (59.90, "دَا مَكَان فِكْرِتَك إِنْتَ!", "It’s waiting for your idea."),
    (65.95, "مِش لَازِمْ تِرَتِّبْ كُلّ التَّفَاصِيلْ. اِحْكِي لِهِشَام عَنْ فِكْرِتَكْ، وَفَكَّرُوا فِيهَا سَوَا.", "You don’t need all the details. Tell Hesham what you have in mind and work it out together."),
    (71.75, "إِنْتَ عَلَيْك الْفِكْرَه، وَالشَّايْ عَلَيَّ!", "You bring the idea. I’ll bring the tea!"),
)

# Spoken while the show waits for the visitor. The captions live in show-script.ts.
PROMPTS = {
    "files": ("اِبْدَأ بِالمَلَفّ الأَخْضَر، وأَنَا مَعَاك خَطْوَة بِخَطْوَة.", "Start with the green folder. I’ll guide you through it."),
    "files-lost": ("المَاوْس فِي مَلَفّ مِن دُول. اِبْدَأ بِالأَخْضَر، وأَنَا مَعَاك.", "Your cursor’s in one of these. Start with the green one. I’m with you."),
    "guard": ("لَأ، دَه مُفَاجْأَة! خَلِّيه لِلآخِر.", "Not yet, that’s the surprise! Save it for last."),
    "clinic": ("دُوس عَلَى شَاشِة التِّلِيفُون، وهَنِفْتَح الخَدَمَات.", "Tap the phone, and we’ll open the services."),
    "book": ("دوس على الغلاف، ونفتح الكتاب سوا.", "Tap the cover, and we’ll open it together."),
    "next-caper": ("كِدَه شُفْت الحَجْز. تَعَالَى أَوَرِّيك كَابِرْ مَصْر.", "That’s booking done. Next, let me show you Caper Egypt."),
    "next-center": ("حِلْو! دِلْوَقْتِي تَعَالَى نْشُوف المَرْكَز الطِّبِّي.", "Nice! Now let’s see the Cancer Center."),
    "next-behind": ("شُفْت الاِتْنِين! تَعَالَى أَوَرِّيك وَرَا الكَوَالِيس.", "You’ve seen both! Come behind the scenes with me."),
    "curtain": ("شِيل السِّتَارَة، وأَنَا أَوَرِّيك الشُّغْل اللِّي وَرَاهَا.", "Lift the curtain, and I’ll show you the work behind it."),
    "folder": ("جِه وَقْتُه! اِفْتَح المَلَفّ.", "It’s time! Open the folder."),
    "folder-lost": ("المَاوْس جُوَّه دَه! اِفْتَحُه وخُدُه.", "Your cursor’s in here! Open it and grab it."),
    "idea": ("قُول لِهِشَام فِكْرِتَك، وأَنَا هَفْتَح لَك الرِّسَالَة.", "Tell Hesham your idea. I’ll open the message for you."),
    "nudge": ("خُد وَقْتَك. أَنَا هِنَا لَو اِحْتَجْتِنِي.", "Take your time. I’m right here."),
}
# The `holds` in show-script.ts. A line has to finish before its stop.
STOPS = (17.95, 23.1, 30.95, 32.2, 43.45, 46.76, 57.6, 64.9, DURATION)


async def download_take(language, index, line, directory, slots):
    import edge_tts

    voice = VOICES[language]
    rate = "+7%" if language == "ar" else "+4%"
    pitch = "+4Hz"
    key = hashlib.sha256(f"{voice}|{rate}|{pitch}|{line}".encode()).hexdigest()[:12]
    target = directory / f"{language}-{index:02d}-{key}.mp3"
    if target.is_file() and target.stat().st_size > 0:
        return target

    temp = target.with_suffix(".partial")
    async with slots:
        for attempt in range(6):
            try:
                await edge_tts.Communicate(
                    line, voice, rate=rate, pitch=pitch, connect_timeout=20, receive_timeout=20
                ).save(str(temp))
                temp.replace(target)
                print(f"Saved {target.name}", flush=True)
                return target
            except (Exception, asyncio.CancelledError) as error:
                temp.unlink(missing_ok=True)
                if attempt == 5 or isinstance(error, asyncio.CancelledError):
                    raise
                print(f"Retrying {target.name} after {type(error).__name__}: {error}", file=sys.stderr, flush=True)
                await asyncio.sleep(min(2**attempt, 10) + random.random())


def performed_dialogue(language, work):
    """Bring every performed line to the same loudness, or return None when some are missing."""
    count = len(DIALOGUE) + len(PROMPTS)
    sources = [PERFORMANCES / f"{language}-{index:02d}.mp3" for index in range(count)]
    if not all(path.is_file() for path in sources):
        return None
    takes = []
    for source in sources:
        report = command("ffmpeg", "-hide_banner", "-i", source, "-af", "ebur128", "-f", "null", "-", capture=True)
        loudness = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", report.stderr)[-1])
        take = work / f"{source.stem}.wav"
        command(
            "ffmpeg", "-loglevel", "error", "-y", "-i", source, "-af",
            f"volume={-19.6 - loudness:.2f}dB,alimiter=limit=0.84:level=false", take,
        )
        takes.append(take)
    return takes


async def download_dialogue(languages, directory):
    # Include local OS certificate authorities alongside the package CA bundle.
    from edge_tts.network import SSL_CTX
    SSL_CTX.load_default_certs()
    slots = asyncio.Semaphore(3)
    pending = [
        download_take(language, index, row[1 + (language == "en")], directory, slots)
        for language in languages
        for index, row in enumerate((*DIALOGUE, *((0, *lines) for lines in PROMPTS.values())))
    ]
    results = await asyncio.gather(*pending, return_exceptions=True)
    failures = [result for result in results if isinstance(result, BaseException)]
    if failures:
        raise RuntimeError(f"Failed to download {len(failures)} takes.") from failures[0]
    total = len(DIALOGUE) + len(PROMPTS)
    return {
        language: results[index * total:(index + 1) * total]
        for index, language in enumerate(languages)
    }


def command(*args, capture=False):
    return subprocess.run(args, check=True, capture_output=capture, text=capture, encoding="utf-8" if capture else None)


def speech_bounds(path):
    duration_result = command(
        "ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path, capture=True
    )
    duration = float(duration_result.stdout.strip())
    result = command(
        "ffmpeg", "-hide_banner", "-i", path,
        "-af", "silencedetect=noise=-47dB:d=0.085", "-f", "null", "-", capture=True,
    )
    markers = re.findall(r"silence_(start|end): ([\d.]+)", result.stderr)
    pauses = [(float(start[1]), float(end[1])) for start, end in zip(markers[::2], markers[1::2])]
    start, end = 0, duration
    if pauses and pauses[0][0] < 0.025:
        start = max(0, pauses[0][1] - 0.023)
    if pauses and pauses[-1][1] > duration - 0.07:
        end = min(duration, pauses[-1][0] + 0.055)
    if end <= start:
        raise ValueError(f"Silent take: {path.name}")
    return start, end


def captions(language):
    """The words shown on screen, from show-script.ts: one line per take, in the same order."""
    script = (SCRIPT.parents[2] / "src/components/idea-os/show-script.ts").read_text(encoding="utf8")
    column = 0 if language == "ar" else 1
    prompts = {
        name: lines[column] for name, *lines in
        re.findall(r'^  "?([\w-]+)"?: \["([^"]+)", "([^"]+)"\],$', script, re.M)
    }
    spoken = [
        lines[column] for *lines, effect in
        re.findall(r'^  \[[\d.]+, [\d.]+, "([^"]+)", "([^"]+)"(, true)?\],$', script, re.M) if not effect
    ]
    if len(spoken) != len(DIALOGUE):
        raise ValueError(f"{len(spoken)} captions for {len(DIALOGUE)} lines")
    return spoken + [prompts[name] for name in PROMPTS]


def word_times(path, start, end, text):
    """When each word begins, then when the last one ends, in seconds from the start of the take.

    The pauses in the recording are matched to gaps between words. Between two
    pauses, every word takes its share of the time by length.
    """
    words = text.split()
    weights = [len(re.sub(r"[^\w]|[\u064b-\u0652]", "", word)) + 1.2 for word in words]
    report = command(
        "ffmpeg", "-hide_banner", "-i", path, "-af", "silencedetect=noise=-38dB:d=0.09", "-f", "null", "-", capture=True
    ).stderr
    marks = [float(value) for value in re.findall(r"silence_(?:start|end): (-?[\d.]+)", report)]
    quiet_parts = [(max(0, a - start), b - start) for a, b in zip(marks[::2], marks[1::2])]
    # A breath may come before the first word.
    opening = max((b for a, b in quiet_parts if a <= .16 and b < (end - start) / 2), default=0)
    length = min((a for a, b in quiet_parts if b > end - start - .12), default=end - start - 0.05)
    pauses = []
    for a, b in quiet_parts:
        if a <= opening or a >= length:
            continue
        if pauses and a - pauses[-1][1] < .1:
            pauses[-1] = (pauses[-1][0], b)
        else:
            pauses.append((a, b))
    pace = (length - opening - sum(b - a for a, b in pauses)) / sum(weights)

    def misfit(first, last, duration):
        expected = sum(weights[first:last]) * pace
        return (duration - expected) ** 2 / expected

    # best[(word, pause)]: the cheapest way to speak everything before `word`, ending at `pause`.
    best = {(0, -1): (0, None)}
    for index, (quiet, resume) in enumerate(pauses):
        for word in range(1, len(words)):
            options = []
            for (before, last), (cost, _) in best.items():
                if before >= word or last >= index:
                    continue
                since = pauses[last][1] if last >= 0 else opening
                skipped = sum(b - a for a, b in pauses[last + 1:index])
                comma = 0 if re.search(r"[،,.…؟?!]$", words[word - 1]) else (resume - quiet) * 1.2
                options.append((cost + misfit(before, word, quiet - since - skipped * .5) + skipped * 1.4 + comma, (before, last)))
            if options:
                best[(word, index)] = min(options)
    final = min(
        (cost + misfit(word, len(words), length - (pauses[last][1] if last >= 0 else opening)) + sum(b - a for a, b in pauses[last + 1:]) * 1.4, (word, last))
        for (word, last), (cost, _) in best.items()
    )[1]
    chain = [(len(words), None)]
    while final is not None:
        chain.append(final)
        final = best[final][1]
    chain.reverse()
    times = []
    for (first, pause), (last, following) in zip(chain, chain[1:]):
        opens = pauses[pause][1] if pause is not None and pause >= 0 else opening
        closes = pauses[following][0] if following is not None else length
        share = (closes - opens) / sum(weights[first:last])
        for word in range(first, last):
            times.append(opens + share * sum(weights[first:word]))
    return [*times, length]


def voice_levels(levels, duration):
    samples = array("h", levels.read_bytes())
    if sys.byteorder != "little":
        samples.byteswap()
    size = 8000 // FPS
    envelope = []
    for offset in range(0, round(duration * 8000), size):
        block = samples[offset:offset + size]
        rms = math.sqrt(sum(value * value for value in block) / size)
        db = 20 * math.log10(max(1, rms) / 32768)
        envelope.append(format(max(0, min(15, round((db + 44) * .5))), "x"))
    return "".join(envelope)


def render_mix(language, takes, effects, work):
    inputs = ["-i", effects]
    filters = ["[0:a]volume=-1dB[effects]"]
    tracks = []
    lines = captions(language)
    words = []
    for index, (path, (at, *unused)) in enumerate(zip(takes, DIALOGUE), start=1):
        start, end = speech_bounds(path)
        next_at = DIALOGUE[index][0] if index < len(DIALOGUE) else DURATION
        next_stop = next(stop for stop in STOPS if stop > at)
        window = min(next_at - 0.085, next_stop - 0.02) - at
        tempo = max(1, (end - start + 0.055) / window)
        length = (end - start) / tempo
        delay = round(at * 1_000)
        words.append([round(at + time / tempo, 2) for time in word_times(path, start, end, lines[index - 1])])
        print(f"{language} {at:05.2f}–{at + length:05.2f}s at {tempo:.2f}×", flush=True)
        inputs.extend(["-i", path])
        filters.append(
            f"[{index}:a]atrim=start={start}:end={end},asetpts=PTS-STARTPTS,"
            f"aresample={SAMPLE_RATE},highpass=f=68,atempo={tempo:.6f},"
            "acompressor=threshold=0.17:ratio=2:attack=8:release=65:makeup=1.2,"
            f"afade=t=in:d=0.006,afade=t=out:st={max(0, length - 0.027):.6f}:d=0.027,"
            f"pan=stereo|c0=c0|c1=c0,atrim=duration={window:.6f},adelay={delay}:all=1[v{index}]"
        )
        tracks.append(f"[v{index}]")
    filters.append(
        "".join(tracks) + f"amix=inputs={len(tracks)}:duration=longest:normalize=0,"
        "asplit[voice][meter];[effects][voice]amix=inputs=2:duration=first:normalize=0[mix]"
    )
    mix = work / f"{language}.wav"
    # Isolate the rendered dialogue, so thumps and clicks never move Pixel's lips.
    levels = work / f"{language}.pcm"
    command(
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *inputs,
        "-filter_complex", ";".join(filters), "-map", "[mix]", "-c:a", "pcm_f32le", mix,
        "-map", "[meter]", "-ar", "8000", "-ac", "1", "-f", "s16le", levels,
    )
    data = {
        "fps": FPS, "levels": voice_levels(levels, DURATION),
        "prompts": render_prompts(language, takes[len(DIALOGUE):], work),
        "words": words,
        "promptWords": {
            name: [round(time, 2) for time in word_times(path, *speech_bounds(path), line)]
            for name, path, line in zip(PROMPTS, takes[len(DIALOGUE):], lines[len(DIALOGUE):], strict=True)
        },
    }
    (OUTPUT / f"{language}.json").write_text(json.dumps(data) + "\n", encoding="utf8")
    return mix


def render_prompts(language, takes, work):
    levels = {}
    for name, path in zip(PROMPTS, takes, strict=True):
        start, end = speech_bounds(path)
        meter = work / f"{language}-{name}.pcm"
        command(
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", path, "-filter_complex",
            f"[0:a]atrim=start={start}:end={end},asetpts=PTS-STARTPTS,aresample={SAMPLE_RATE},highpass=f=68,"
            "acompressor=threshold=0.17:ratio=2:attack=8:release=65:makeup=1.2,asplit[voice][meter];"
            f"[voice]loudnorm=I=-16:TP=-2:LRA=10,aresample={SAMPLE_RATE}[out]",
            "-map", "[out]", "-c:a", "libmp3lame", "-q:a", "4", "-map_metadata", "-1", OUTPUT / f"{language}-{name}.mp3",
            "-map", "[meter]", "-ar", "8000", "-ac", "1", "-f", "s16le", meter,
        )
        levels[name] = voice_levels(meter, end - start)
    return levels


def export_mp3(language, mix):
    target = OUTPUT / f"{language}.mp3"
    normalize = "loudnorm=I=-16:TP=-2:LRA=10"
    report = command(
        "ffmpeg", "-hide_banner", "-i", mix, "-af", normalize + ":print_format=json",
        "-f", "null", "-", capture=True,
    )
    measured = json.JSONDecoder().raw_decode(report.stderr[report.stderr.rindex("{"):])[0]
    options = {
        "measured_I": measured["input_i"],
        "measured_TP": measured["input_tp"],
        "measured_LRA": measured["input_lra"],
        "measured_thresh": measured["input_thresh"],
        "offset": measured["target_offset"],
        "linear": "true",
    }
    normalize += "".join(f":{key}={value}" for key, value in options.items())
    with tempfile.NamedTemporaryFile(suffix=".mp3", dir=OUTPUT, delete=False) as temp_file:
        temp = Path(temp_file.name)
    try:
        command(
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", mix,
            "-af", f"{normalize},aresample={SAMPLE_RATE},atrim=end={DURATION}",
            "-c:a", "libmp3lame", "-q:a", "2", "-map_metadata", "-1", temp,
        )
        temp.replace(target)
    finally:
        temp.unlink(missing_ok=True)


def render(paths, work):
    OUTPUT.mkdir(parents=True, exist_ok=True)
    effects = work / "effects.wav"
    command("node", SCRIPT.with_suffix(".mjs"), effects)
    for language, takes in paths.items():
        export_mp3(language, render_mix(language, takes, effects, work))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--takes", type=Path, help="Keep and reuse downloaded takes in this directory.")
    parser.add_argument("--language", choices=VOICES, action="append", help="Render only the selected language.")
    parser.add_argument("--takes-only", action="store_true", help="Download takes for review without rendering.")
    options = parser.parse_args()
    if options.takes_only and options.takes is None:
        parser.error("--takes-only requires --takes.")
    languages = options.language or tuple(VOICES)
    with tempfile.TemporaryDirectory(prefix="pixel-live-audio-") as temp:
        work = Path(temp)
        directory = options.takes or work
        directory.mkdir(parents=True, exist_ok=True)
        paths = {language: performed_dialogue(language, work) for language in languages}
        missing = [language for language, takes in paths.items() if takes is None]
        if missing:
            paths.update(asyncio.run(download_dialogue(missing, directory)))
        if not options.takes_only:
            render(paths, work)


if __name__ == "__main__":
    main()
