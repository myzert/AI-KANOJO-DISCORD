import sys
import os
import speech_recognition as sr

def transcribe(wav_path, lang="id-ID"):
    if not os.path.exists(wav_path):
        return ""
    
    r = sr.Recognizer()
    try:
        with sr.AudioFile(wav_path) as source:
            audio = r.record(source)
        text = r.recognize_google(audio, language=lang)
        return text
    except (sr.UnknownValueError, sr.RequestError):
        return ""
    except Exception as e:
        return ""

if __name__ == "__main__":
    if len(sys.argv) > 1:
        wav_file = sys.argv[1]
        lang_code = sys.argv[2] if len(sys.argv) > 2 else "id-ID"
        result = transcribe(wav_file, lang_code)
        if result:
            print(result)
