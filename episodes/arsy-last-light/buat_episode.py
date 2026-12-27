#!/usr/bin/env python3
"""Tulis episode.json + pembedahan.json arsy-last-light dari naskah terkunci dan suara.json.
Integrasi scene halaman-senja-misi (aset sah registry: kuas-arsy, kuas-bimo,
lenteraApi, lenteraApiBimo, sobekan, ikatKuncir, jubahSeprai): nama rencana
dipetakan di PETA_ASET, unsur set (kardus/kucing/tali-lentera/seprai jemuran)
bukan aset, elemen motivasi dilengkapi sampai seluruh aset tampilan lakon,
titik event/skor/bukti memakai nama titik scene, durasi shot menutup lama
lakon, dan kartuMisi memakai format tools/kartu_episode.py (pilih tepat tiga
kartu + mulaiFrame frame masuk s200; balas/sobekan/harga di pembedahan)."""
import json, math
from pathlib import Path
H = Path(__file__).parent
suara = json.loads((H / "suara.json").read_text())
INTENT = {
 "l01": "overconfident, one flame is plenty", "l02": "declaring the mission, alone",
 "l03": "dry irony, the wind disagrees", "l04": "small, hopeful, still dark",
 "l05": "instant plan, run", "l06": "deadpan physics lesson",
 "l07": "smug professional backwards walk", "l08": "warning shout, too late",
 "l09": "proud denial, sheet as fashion", "l10": "deadpan cat patience",
 "l11": "indignant, not a toy", "l12": "quiet truth, first night",
 "l13": "whispered plea to the flame", "l14": "the hard admission, alone fails",
 "l15": "eager, ready to help", "l16": "directing, be a wall",
 "l17": "delighted, it caught", "l18": "warm, same words, new meaning",
 "l19": "to camera, pick tomorrow's mission"}
lines = [{"id": k, "speaker": v["speaker"], "text": v["text"],
          "durationSec": v["durationSec"], "intent": INTENT[k]}
         for k, v in suara.items()]

def dur(target, line_ids, lead, tail, gap=0):
    speech = sum(math.ceil(suara[i]["durationSec"] * 24) for i in line_ids)
    return max(target, lead + speech + gap * max(0, len(line_ids) - 1) + tail)

def shot(sid, cam, motion, intent, target, because, action, reason, on, why,
         elements, line=None, lead=8, tail=12, gap=0, link=None, events=None,
         from_=None, setwhy=None):
    ids = line if isinstance(line, list) else ([line] if line else [])
    s = {"id": sid, "scene": "halaman-senja-misi", "set": "halaman-senja",
         "camera": cam, "motion": [motion], "intent": intent,
         "durationFrames": dur(target, ids, lead, tail, gap),
         "leadFrames": lead, "tailFrames": tail,
         "assets": list(elements.keys()), "samples": 12,
         "motivation": {"because": because, "action": action,
                        "camera": {"reason": reason, "on": on, "why": why},
                        "elements": elements}}
    if setwhy: s["motivation"]["set"] = setwhy
    MOVE = {"s050": "Camera tracks sideways with her run so the lantern swing and Bimo left behind read",
            "s060": "Camera keeps tracking as she brakes and cups the flame laid back by her own wind",
            "s070": "Camera drifts with her backwards shuffle so the upright flame stays framed behind her body",
            "s170": "Camera tracks slowly beside the pair shuffling together behind Bimo the wall"}
    if sid in MOVE: s["motivation"]["camera"]["move"] = MOVE[sid]
    if len(ids) == 1: s["line"] = ids[0]
    elif ids: s["lines"] = ids; s["gapFrames"] = gap
    if link: s["link"] = link
    if events: s["events"] = events
    if from_: s["from"] = from_
    return s

shots = [
 shot("s010", "nyala-dekat", "nyala", "Hook: Arsy holds the only lit lantern, flame leaning in the wind; Bimo beside her holds his dark lantern with both hands, moving boxes behind",
      84, "awal", "She lifts her lit lantern like the answer is already obvious",
      "detail", "lentera-arsy", "Medium frame at child chest height holds lit flame, dark lantern, both faces and the boxes in the first three seconds",
      {"kuas-arsy": "pelaku: overconfident keeper of the only flame",
       "kuas-bimo": "pelaku: new neighbour waiting with his dark lantern",
       "lentera-arsy": "taruhan: the one lit flame, already leaning in the wind",
       "lentera-bimo": "taruhan: identical lantern, completely dark",
       "kardus": "tanam: moving boxes prove Bimo arrived today"},
      line="l01", lead=6, tail=12,
      setwhy="Dusk yard, wind rising: sheet on the line at frame edge, unlit lantern string and dark house behind",
      events=[{"at": "nyala.angkat", "sound": "lentera-klik"},
              {"at": "nyala.miring", "sound": "angin-hembus"}]),
 shot("s020", "tulis-dekat", "tulis", "Arsy fixes her ponytail, writes the mission on a torn paper scrap on the bench and pats it onto the fence",
      96, "s010", "She writes LIGHT BIMO'S LANTERN. ALONE. and pins it up like a contract",
      "detail", "sobekan", "Close frame makes the written mission readable as she says it",
      {"kuas-arsy": "pelaku: writing her solo mission down",
       "sobekan": "tanam: torn paper that will be crossed out at the end",
       "lentera-arsy": "taruhan: lit lantern waiting beside the bench"},
      line="l02", lead=10, tail=12,
      link={"kind": "cause", "why": "Declaring it easy makes her write the mission and the word ALONE"},
      events=[{"at": "tulis.sobek", "sound": "kertas-sobek"},
              {"at": "tulis.tekan", "sound": "tangkap"}]),
 shot("s030", "peta-luas", "peta", "Whole yard: laundry sheet, fence with cat on the rail, porch with moving boxes, unlit lantern string, sky darkening",
      96, "s020", "She surveys the yard she must cross while everything leans one way in the wind",
      "ungkap", "kuas-arsy", "Wide high frame reads the depth geography: laundry front-left, fence centre, porch and dark house behind",
      {"kuas-arsy": "pelaku: small keeper measuring a windy yard",
       "lentera-arsy": "taruhan: flame leaning the same way as sheet and leaves",
       "seprai": "petunjuk: laundry sheet shows the wind direction before anyone reacts",
       "kucing": "tanam: cat on the fence rail, watching the tassel already",
       "tali-lentera": "tanam: unlit lantern string waiting overhead"},
      line="l03", lead=8, tail=12,
      link={"kind": "cause", "why": "The written mission sends her across a yard the wind already owns"},
      events=[{"at": "peta.angin", "sound": "angin-hembus"},
              {"at": "peta.kibar", "sound": "kain-kibas"}]),
 shot("s040", "gelap-dekat", "gelap", "Bimo lifts his dark lantern; his house windows are dark behind him; Arsy steps in staring at her flame",
      96, "s030", "Bimo shows the dark lantern and waits for Arsy's plan",
      "reaksi", "kuas-bimo", "Close frame pairs the dark lantern with the dark house behind his shoulder",
      {"kuas-bimo": "pelaku: asking without begging, lantern raised",
       "lentera-bimo": "taruhan: still dark, held with both hands",
       "kuas-arsy": "pelaku: studying her flame for an answer",
       "lentera-arsy": "petunjuk: the only light either of them has"},
      line="l04", lead=10, tail=14,
      link={"kind": "cause", "why": "The wind map leaves Bimo's lantern dark, so he shows her the problem"}),
 shot("s050", "lari-sedang", "lari", "Arsy runs toward the porch, lantern swinging, Bimo left behind",
      84, "s040", "She solves it with speed and takes off",
      "ikuti", "kuas-arsy", "Sideways tracking keeps the run, swinging lantern and abandoned Bimo readable",
      {"kuas-arsy": "pelaku: running the flame to safety, she thinks",
       "lentera-arsy": "taruhan: swinging hard at the end of her arm",
       "kuas-bimo": "petunjuk: left behind, still holding his dark lantern"},
      line="l05", lead=6, tail=10,
      link={"kind": "cause", "why": "His dark lantern triggers her fastest, worst idea"},
      events=[{"at": "lari.langkah", "sound": "tapak-batu"}]),
 shot("s060", "lari-dekat", "lari", "The flame lies flat backwards, nearly out; Arsy brakes hard and cups it",
      84, "s050", "She skids to a stop and shields the flame she almost blew out herself",
      "tekan", "lentera-arsy", "Closer tracking shows the flame flattened against the run direction",
      {"kuas-arsy": "pelaku: braking and cupping the flame",
       "lentera-arsy": "taruhan: flame laid flat by her own running wind",
       "seprai": "petunjuk: sheet still leaning the true wind's way"},
      line="l06", lead=2, tail=14, from_="continue",
      link={"kind": "action", "why": "The same run continues closer as the flame gives up"},
      events=[{"at": "lari.rem", "sound": "tapak-batu"},
              {"at": "lari.tangkup", "sound": "kain-kibas"}]),
 shot("s070", "mundur-sedang", "mundur", "Arsy walks backwards slowly, body as a shield, flame small and upright; Bimo follows, unsure",
      96, "s060", "She becomes the windbreak and shuffles backwards like a professional",
      "reaksi", "kuas-arsy", "Medium frame proves the method works: upright flame behind her body",
      {"kuas-arsy": "pelaku: backwards-walking shield, very professional",
       "lentera-arsy": "taruhan: small upright flame, protected for now",
       "kuas-bimo": "petunjuk: following at a distance, not invited to help"},
      line="l07", lead=8, tail=12,
      link={"kind": "cause", "why": "Her own wind teaches her to walk backwards as the shield"},
      events=[{"at": "mundur.langkah", "sound": "tapak-batu"}]),
 shot("s080", "seprai-sedang", "seprai", "Arsy's back touches the laundry sheet; it wraps her shoulders and the lantern swings out",
      84, "s070", "She backs straight into the sheet she never looked at",
      "tekan", "seprai", "Medium frame catches the sheet swallowing her shoulders as Bimo shouts",
      {"kuas-arsy": "pelaku: backing blind into the laundry",
       "seprai": "lawan: sheet wraps her shoulders and swings the lantern",
       "lentera-arsy": "taruhan: swung out, flame shrinking",
       "kuas-bimo": "pelaku: shouting the warning one second late"},
      line="l08", lead=36, tail=16,
      link={"kind": "cause", "why": "Walking backwards means never seeing the laundry line"},
      events=[{"at": "seprai.bungkus", "sound": "kain-kibas"}]),
 shot("s090", "seprai-dekat", "seprai", "Arsy emerges from the sheet wearing it like a cape, flame smaller, face proudly unbothered",
      84, "s080", "She poses in her accidental cape and denies everything",
      "reaksi", "kuas-arsy", "Closer frame lands the cape, the proud face and the smaller flame together",
      {"kuas-arsy": "pelaku: wearing the sheet on purpose, allegedly",
       "seprai": "petunjuk: cape that proves the collision happened",
       "lentera-arsy": "taruhan: flame smaller after the wrap"},
      line="l09", lead=2, tail=14, from_="continue",
      link={"kind": "action", "why": "Emerging from the sheet continues in a closer frame"}),
 shot("s100", "kucing-sedang", "kucing", "The cat sits on the fence rail, paws on the rail, eyes locked on the swinging lantern tassel",
      96, "s090", "The cat tracks the tassel, not the flame, tail still",
      "ungkap", "kucing", "Medium frame holds cat on rail, tassel swinging near it, Arsy below",
      {"kucing": "lawan: hunter who waited all day for the tassel",
       "lentera-arsy": "taruhan: tassel swinging into paw range",
       "kuas-arsy": "pelaku: unaware, still posing in her cape"},
      line="l10", lead=8, tail=12,
      link={"kind": "cause", "why": "The sheet collision set the tassel swinging in front of the cat"},
      events=[{"at": "kucing.tatap", "sound": "kucing-meong"}]),
 shot("s110", "kucing-dekat", "kucing", "The cat bats the tassel; the lantern spins; Arsy freezes cupping it; the cat leaps fence to bench",
      72, "s100", "She freezes around the spinning lantern and protests",
      "tekan", "lentera-arsy", "Closer frame shows paw on tassel as the cause of the spin",
      {"kucing": "lawan: batting the tassel, then leaping to the bench",
       "lentera-arsy": "taruhan: spinning lantern, flame whipped around",
       "kuas-arsy": "pelaku: frozen, cupping, protesting"},
      line="l11", lead=18, tail=10, from_="continue",
      link={"kind": "action", "why": "The cat's stare continues into the bat and the spin"},
      events=[{"at": "kucing.tepuk", "sound": "kucing-kaget"},
              {"at": "kucing.lompat", "sound": "desir-lompat"}]),
 shot("s120", "percik-dekat", "percik", "Silence: the flame is a pulsing spark between the two lanterns; two faces lean close, music thins",
      96, "s110", "Both children lean toward the last spark and nobody speaks",
      "tekan", "lentera-arsy", "Close still frame makes the tiny spark the whole stake",
      {"lentera-arsy": "taruhan: one pulsing spark left of the flame",
       "lentera-bimo": "taruhan: dark lantern waiting beside the spark",
       "kuas-arsy": "pelaku: holding still, afraid to breathe on it",
       "kuas-bimo": "pelaku: leaning in, holding his lantern steady"},
      lead=0, tail=0,
      link={"kind": "cause", "why": "Run, sheet and cat spent the flame down to a spark"},
      events=[{"at": "percik.denyut", "sound": "angin-hembus"}]),
 shot("s130", "malam-pertama-dekat", "malam-pertama", "Bimo grips his dark lantern; moving boxes and his dark house behind his shoulder",
      84, "s120", "Bimo tells the truth quietly while holding the dark lantern tight",
      "reaksi", "kuas-bimo", "Close frame proves first night with boxes and dark windows behind him",
      {"kuas-bimo": "pelaku: admitting why the dark matters",
       "lentera-bimo": "taruhan: dark lantern gripped with both hands",
       "kardus": "petunjuk: moving boxes prove he arrived today",
       "kuas-arsy": "petunjuk: listening, spark cupped between them"},
      line="l12", lead=12, tail=18,
      link={"kind": "cause", "why": "The dying spark forces out why tonight matters to Bimo"}),
 shot("s140", "diam-dekat", "diam", "Arsy cups the spark with both hands and whispers; her ponytail tie slides off onto the bench",
      96, "s130", "She begs the spark to stay and does not cry",
      "reaksi", "kuas-arsy", "Close still frame reads the whisper, cupped hands and falling hair tie",
      {"kuas-arsy": "pelaku: whispering to the spark, holding back tears",
       "lentera-arsy": "taruhan: spark cupped in both hands",
       "ikat-kuncir": "petunjuk: hair tie falling means she is truly sad"},
      line="l13", lead=14, tail=24,
      link={"kind": "cause", "why": "His first night makes losing the spark unbearable"},
      events=[{"at": "diam.jatuh", "sound": "tangkap"}]),
 shot("s150", "diam-luas", "diam", "Silence: yard nearly dark, one spark; Bimo steps closer; Arsy turns to him",
      96, "s140", "She stops trying alone and looks at Bimo; the decision is visible",
      "ungkap", "kuas-arsy", "Wide still frame shows one spark in a dark yard and the turn toward help",
      {"kuas-arsy": "pelaku: turning from the spark to Bimo",
       "kuas-bimo": "pelaku: stepping closer, ready",
       "lentera-arsy": "taruhan: the last spark in a nearly dark yard",
       "tali-lentera": "tanam: unlit string still waiting overhead"},
      lead=0, tail=0, from_="continue",
      link={"kind": "action", "why": "The same stillness continues wider as she turns to Bimo"}),
 shot("s160", "tolong-sedang", "tolong", "Arsy faces Bimo, shoulders down, admits it; Bimo straightens, ready, steps into centre frame",
      96, "s150", "She asks for help herself and Bimo answers at once",
      "reaksi", "kuas-arsy", "Medium two-shot holds the admission and Bimo stepping in",
      {"kuas-arsy": "pelaku: admitting she cannot do it alone",
       "kuas-bimo": "pelaku: stepping into centre frame, ready to help",
       "lentera-arsy": "taruhan: spark waiting between them",
       "lentera-bimo": "petunjuk: dark lantern he still carries"},
      line=["l14", "l15"], lead=8, tail=10, gap=8,
      link={"kind": "cause", "why": "Turning to Bimo becomes asking him out loud"}),
 shot("s170", "tembok-sedang", "tembok", "Bimo stands arms spread as a wall; Arsy behind him; they shuffle sideways together, flame upright and growing; cat follows on the bench",
      96, "s160", "She directs Bimo into a wind wall and they move as one",
      "ikuti", "lentera-arsy", "Slow tracking shows the upright flame exactly behind Bimo's body: the calm pocket",
      {"kuas-bimo": "pelaku: the wall, arms spread against the wind",
       "kuas-arsy": "pelaku: directing and carrying the flame behind him",
       "lentera-arsy": "taruhan: flame upright and growing in the calm pocket",
       "seprai": "petunjuk: sheet still flapping outside the calm pocket",
       "kucing": "petunjuk: cat following along the bench, tassel forgotten"},
      line="l16", lead=8, tail=18,
      link={"kind": "cause", "why": "Bimo's readiness lets Arsy aim him at the wind"},
      events=[{"at": "tembok.langkah", "sound": "tapak-batu"},
              {"at": "tembok.kibar", "sound": "kain-kibas"}]),
 shot("s180", "sambung-dekat", "sambung", "The two lanterns meet; a held silence; the flame catches across and Bimo's lantern lights",
      96, "s170", "She brings the lanterns together and the light jumps",
      "detail", "lentera-bimo", "Close still frame holds the silence before the catch so the transfer is seen, not announced",
      {"lentera-arsy": "taruhan: flame reaching across to its twin",
       "lentera-bimo": "bayar: dark lantern catching light at last",
       "kuas-bimo": "pelaku: watching his lantern light up",
       "kuas-arsy": "pelaku: holding both flames steady together"},
      line="l17", lead=64, tail=12,
      link={"kind": "cause", "why": "The calm pocket lets the flame grow tall enough to jump"},
      events=[{"at": "sambung.nyala", "sound": "api-nyala"},
              {"at": "sambung.klik", "sound": "lentera-klik"}]),
 shot("s190", "gantung-luas", "gantung", "Both lanterns hang; the lantern string lights one by one; sheet-cape flaps; the paper scrap is crossed out: WE CARRIED IT.",
      96, "s180", "They hang the lanterns and Arsy corrects the mission paper",
      "ungkap", "tali-lentera", "Wide frame holds two lit lanterns, lighting string, cape and crossed-out paper in one payoff",
      {"tali-lentera": "bayar: string lighting one lantern at a time",
       "lentera-arsy": "bayar: first flame, now shared",
       "lentera-bimo": "bayar: Bimo's lantern lit on his first night",
       "sobekan": "bayar: ALONE crossed out, WE CARRIED IT. written",
       "kuas-arsy": "pelaku: looking up at what they carried together",
       "kuas-bimo": "pelaku: face lit by his own lantern"},
      line="l18", lead=10, tail=18,
      link={"kind": "cause", "why": "The caught flame lights the string and rewrites the mission"},
      events=[{"at": "gantung.nyala", "sound": "lentera-klik"},
              {"at": "gantung.coret", "sound": "kertas-kibar"}]),
 shot("s200", "pilih-sedang", "pilih", "Three mission cards clipped to the lit string; Arsy glances to camera and invites the pick; Bimo beside her holds his lit lantern",
      192, "s190", "She presents tomorrow's three missions and asks the audience to pick",
      "reaksi", "kuas-arsy", "Medium frame keeps cards readable in the upper third, faces centre, captions clear below",
      {"kuas-arsy": "pelaku: glancing to camera, offering the choice",
       "kuas-bimo": "pelaku: beside her with his lit lantern, unaware of camera",
       "tali-lentera": "petunjuk: lit string the three cards clip onto",
       "lentera-bimo": "bayar: first-night light still burning"},
      line="l19", lead=12, tail=24,
      link={"kind": "cause", "why": "Tonight's mission done, tomorrow's three cards go up"},
      events=[{"at": "pilih.kartu1", "sound": "kertas-kibar"},
              {"at": "pilih.kartu2", "sound": "kertas-kibar"},
              {"at": "pilih.kartu3", "sound": "kertas-kibar"}]),
]

# ---------- integrasi registry scene halaman-senja-misi ----------
# Akar KOMBINASI_TAK_ADA kemarin: tampilan() di sutradara.js hanya menerima
# shot bila SEMUA assets shot ada di aset tampilan lakon; nama rencana
# (lentera-arsy dst.) tidak ada di daftar itu, jadi kombinasi yang terdaftar
# identik pun ditolak. Perbaikannya di data episode, bukan di checker:
# petakan nama ke aset sah, buang unsur set yang bukan aset, dan lengkapi
# elemen motivasi sampai seluruh aset tampilan (motivasi memeriksa itu).
PETA_ASET = {"lentera-arsy": "lenteraApi", "lentera-bimo": "lenteraApiBimo",
             "ikat-kuncir": "ikatKuncir", "seprai": "jubahSeprai"}
# kardus/kucing/tali-lentera (dan seprai jemuran sebelum jadi jubah) adalah
# set/kehidupan scene, bukan aset registry; ceritanya tetap di intent dan
# pembedahan, bukan di assets/elements.
ASET_DASAR = ["kuas-arsy", "kuas-bimo", "lenteraApi", "lenteraApiBimo",
              "sobekan", "ikatKuncir"]
ASET_JUBAH = ASET_DASAR + ["jubahSeprai"]  # lakon seprai dan sesudahnya
LENGKAP = {  # elemen aset tampilan yang belum disebut rencana awal
 "s010": {"sobekan": "petunjuk: blank torn scrap waiting on the bench for her mission",
          "ikatKuncir": "petunjuk: neat ponytail tie before the wind ruins everything"},
 "s020": {"kuas-bimo": "petunjuk: waiting off to the side while she writes alone",
          "lenteraApiBimo": "taruhan: dark lantern still waiting for the promised light",
          "ikatKuncir": "petunjuk: ponytail she has just fixed before writing"},
 "s030": {"kuas-bimo": "petunjuk: small figure by the dark house and moving boxes",
          "lenteraApiBimo": "taruhan: unlit lantern dwarfed by the windy yard",
          "sobekan": "petunjuk: mission paper pinned on the fence rail",
          "ikatKuncir": "petunjuk: ponytail already leaning with the wind direction"},
 "s040": {"sobekan": "petunjuk: written promise waiting on the fence behind them",
          "ikatKuncir": "petunjuk: tidy tie while she still feels in control"},
 "s050": {"lenteraApiBimo": "taruhan: dark lantern abandoned with Bimo behind her",
          "sobekan": "petunjuk: mission paper shrinking behind the running start",
          "ikatKuncir": "petunjuk: ponytail streaming backward as she sprints"},
 "s060": {"kuas-bimo": "petunjuk: distant witness to the braking disaster ahead",
          "lenteraApiBimo": "taruhan: dark lantern still far from the flame",
          "sobekan": "petunjuk: fence paper marking where the run began",
          "ikatKuncir": "petunjuk: hair tie shaken loose by the sudden stop"},
 "s070": {"lenteraApiBimo": "taruhan: unlit lantern following behind the backwards shield",
          "sobekan": "petunjuk: mission scrap watching the professional backwards walk",
          "ikatKuncir": "petunjuk: ponytail bobbing with each careful backwards step"},
 "s080": {"lenteraApiBimo": "taruhan: dark lantern swinging near Bimo's warning shout",
          "sobekan": "petunjuk: paper promise fluttering on the fence rail nearby",
          "ikatKuncir": "petunjuk: ponytail about to be swallowed by laundry"},
 "s090": {"kuas-bimo": "pelaku: staring at the accidental cape in disbelief",
          "lenteraApiBimo": "taruhan: still-dark lantern waiting through her pose",
          "sobekan": "petunjuk: mission paper witnessing the cape denial scene",
          "ikatKuncir": "petunjuk: ponytail poking out above the sheet cape"},
 "s100": {"kuas-bimo": "petunjuk: watching the cat watch the tassel",
          "lenteraApiBimo": "taruhan: dark lantern ignored by the hunting cat",
          "sobekan": "petunjuk: fence paper beside the cat's rail perch",
          "ikatKuncir": "petunjuk: ponytail swaying under the cat's stare",
          "jubahSeprai": "petunjuk: sheet cape making her pose impossible to miss"},
 "s110": {"kuas-bimo": "pelaku: flinching as the lantern starts spinning wildly",
          "lenteraApiBimo": "taruhan: unlit lantern steady beside the spinning one",
          "sobekan": "petunjuk: mission scrap rattling on the fence rail",
          "ikatKuncir": "petunjuk: hair tie bouncing while she freezes stiff",
          "jubahSeprai": "petunjuk: cape settling after the cat's bat"},
 "s120": {"sobekan": "petunjuk: solo promise waiting silently on the fence",
          "ikatKuncir": "petunjuk: loosening tie as her confidence drains away",
          "jubahSeprai": "petunjuk: cape hanging still around the tiny spark"},
 "s130": {"lenteraApi": "taruhan: spark cupped beside his dark lantern tonight",
          "sobekan": "petunjuk: written promise now heavier than the paper",
          "ikatKuncir": "petunjuk: her tie slipping while she listens quietly",
          "jubahSeprai": "petunjuk: sheet cape drooping in the sad silence"},
 "s140": {"kuas-bimo": "petunjuk: waiting nearby without interrupting her whisper",
          "lenteraApiBimo": "taruhan: dark lantern hoping the spark survives",
          "sobekan": "petunjuk: ALONE on the fence judging her whisper",
          "jubahSeprai": "petunjuk: cape wrapped close against the cold yard"},
 "s150": {"lenteraApiBimo": "taruhan: unlit lantern in the nearly dark yard",
          "sobekan": "petunjuk: mission paper barely visible on the fence",
          "ikatKuncir": "petunjuk: fallen tie left behind on the bench",
          "jubahSeprai": "petunjuk: cape silhouette around the last spark"},
 "s160": {"sobekan": "petunjuk: solo contract waiting to be proven wrong",
          "ikatKuncir": "petunjuk: bench tie marking how far she fell",
          "jubahSeprai": "petunjuk: cape still on while she admits defeat"},
 "s170": {"lenteraApiBimo": "taruhan: dark lantern carried toward the calm pocket",
          "sobekan": "petunjuk: fence paper fluttering outside Bimo's wind wall",
          "ikatKuncir": "petunjuk: fallen tie waiting on the bench behind",
          "jubahSeprai": "petunjuk: cape flapping beyond the sheltered flame"},
 "s180": {"sobekan": "petunjuk: ALONE still written while the flame jumps",
          "ikatKuncir": "petunjuk: bench tie forgotten in the catching moment",
          "jubahSeprai": "petunjuk: cape framing the two lanterns meeting"},
 "s190": {"ikatKuncir": "petunjuk: fallen tie resting under the lit string",
          "jubahSeprai": "petunjuk: cape flapping beneath the lighting lanterns"},
 "s200": {"lenteraApi": "taruhan: her lantern burning beside tomorrow's three cards",
          "sobekan": "petunjuk: corrected paper WE CARRIED IT on the fence",
          "ikatKuncir": "petunjuk: bench tie left from the sad moment",
          "jubahSeprai": "petunjuk: cape she still wears for the invitation"}}
# kamera.on yang menunjuk unsur set -> aset sah yang jadi pusat frame itu
KAMERA_ON = {"s080": "jubahSeprai", "s100": "lenteraApi", "s190": "lenteraApiBimo"}
# nama titik rencana -> titik lakon scene yang sebenarnya
TITIK_EVENT = {
 ("s010", "nyala.angkat"): "nyala.easy", ("s010", "nyala.miring"): "shot.start",
 ("s020", "tulis.sobek"): "tulis.tulis", ("s020", "tulis.tekan"): "tulis.tepuk",
 ("s030", "peta.kibar"): ("peta.angin", 18),
 ("s050", "lari.langkah"): "lari.run",
 ("s070", "mundur.langkah"): "mundur.mundur",
 ("s080", "seprai.bungkus"): "seprai.sentuh",
 ("s120", "percik.denyut"): "percik.percik",
 ("s140", "diam.jatuh"): "diam.ikatJatuh",
 ("s170", "tembok.langkah"): "tembok.tembok", ("s170", "tembok.kibar"): "tembok.tegak",
 ("s180", "sambung.nyala"): "sambung.sambung", ("s180", "sambung.klik"): "sambung.temu",
 ("s190", "gantung.nyala"): "gantung.taliNyala"}
for s_ in shots:
    aset = ASET_JUBAH if s_["id"] >= "s080" else ASET_DASAR
    elemen = {}
    for nama, alasan in s_["motivation"]["elements"].items():
        sah = PETA_ASET.get(nama, nama)
        if sah in aset:  # unsur set gugur; seprai jemuran gugur sebelum jubah ada
            elemen[sah] = alasan
    elemen.update(LENGKAP[s_["id"]])
    assert set(elemen) == set(aset), (s_["id"], sorted(set(aset) ^ set(elemen)))
    s_["motivation"]["elements"] = {a: elemen[a] for a in aset}
    s_["assets"] = list(aset)
    cam = s_["motivation"]["camera"]
    cam["on"] = KAMERA_ON.get(s_["id"], PETA_ASET.get(cam["on"], cam["on"]))
    assert cam["on"] in aset, (s_["id"], cam["on"])
    for e in s_.get("events", []):
        baru = TITIK_EVENT.get((s_["id"], e["at"]))
        if isinstance(baru, tuple):
            e["at"], e["offsetFrames"] = baru
        elif baru:
            e["at"] = baru
# tanam/bayar berpasangan per aset: lentera Bimo ditanam gelap di s010,
# dibayar menyala s180-s200; sobekan ditanam s020, dibayar dicoret s190.
shots[0]["motivation"]["elements"]["lenteraApiBimo"] = \
    "tanam: identical lantern, completely dark, beside his moving boxes"
shots[18]["motivation"]["elements"]["lenteraApi"] = \
    "taruhan: first flame, now shared on the string"

episode = {
 "episode": "arsy-last-light", "label": "ARSY AND THE LAST LIGHT",
 "style": "style-03", "revision": "r001", "fps": 24, "size": [720, 1280],
 "seed": 271228, "samples": 12, "captions": {"mode": "phrase", "y": 0.76},
 "cast": [
  {"id": "narrator", "role": "narrator", "voiceGender": "perempuan", "language": "en"},
  {"id": "arsy", "rig": "kuas-arsy", "engine": "muse-tts", "preset": "boisterous-rosette",
   "voiceGender": "perempuan", "language": "en"},
  {"id": "bimo", "rig": "kuas-bimo", "engine": "muse-tts", "preset": "affable-sled",
   "voiceGender": "laki-laki", "language": "en"}],
 "lines": lines, "shots": shots,
 "ambience": [
  {"sound": "angin", "gainDb": -2, "fromShot": "s010", "toShot": "s200"},
  {"sound": "angin-ribut", "gainDb": -10, "fromShot": "s100", "toShot": "s150"}],
 "score": {"key": "D", "gainDb": -3, "sections": [
  {"from": "s010", "mood": "riang", "energy": [0.35, 0.5], "theme": "buka",
   "why": "Arsy believes one flame and no help is a complete plan"},
  {"from": "s030", "mood": "penasaran", "energy": [0.45, 0.55], "theme": "tanya",
   "why": "The wind owns the yard and the map proves it"},
  {"from": "s050", "mood": "kejar", "energy": [0.6, 0.7], "theme": "tanya",
   "why": "Running at the problem makes her own wind"},
  {"from": "s070", "mood": "jahil", "energy": [0.5, 0.6], "theme": "tanya",
   "why": "Backwards professional, sheet cape, cat: failures get funnier"},
  {"from": "s110", "mood": "tegang", "energy": [0.55, 0.35], "theme": "tidak",
   "why": "The spinning lantern spends the flame down to a spark"},
  {"from": "s120", "mood": "sepi", "energy": [0.18, 0.12], "theme": "tidak",
   "why": "Sad section: narrator silent, music thins to almost nothing"},
  {"from": "s160", "mood": "cemas", "energy": [0.25, 0.4], "theme": "tidak",
   "why": "Asking for help is the hardest move she makes"},
  {"from": "s170", "mood": "hangat", "energy": [0.4, 0.55], "theme": "tidak",
   "why": "Two children shuffling together behind one upright flame"},
  {"from": "s180", "mood": "haru", "energy": [0.3, 0.6], "theme": "jawab",
   "why": "Held silence, then the flame catches across"},
  {"from": "s190", "mood": "lega", "energy": [0.5, 0.45], "theme": "utuh",
   "why": "String lighting one by one, paper corrected"},
  {"from": "s200", "mood": "jahil", "energy": [0.5, 0.62], "theme": "potong",
   "why": "Three tomorrow cards, audience picks"}],
  "hits": [
  {"shot": "s080", "at": "seprai.sentuh", "do": "henti", "lengthFrames": 18, "power": 0.8,
   "why": "Music stops when the sheet swallows her"},
  {"shot": "s120", "at": "percik.percik", "do": "henti", "lengthFrames": 24, "power": 0.7,
   "why": "Near silence on the last spark"},
  {"shot": "s180", "at": "sambung.sambung", "do": "lega", "lengthFrames": 30, "power": 1.0,
   "why": "The one strongest hit: the flame catches across"}]},
 "kartuMisi": {  # format tools/kartu_episode.py; t = titik kartu lakon pilih
  "mulaiFrame": sum(x["durationFrames"] for x in shots[:-1]),  # frame masuk s200
  "tali": {"y": 210, "lengkung": 46}, "skala": 0.62,
  "pilih": [
   {"cap": "CAN WAIT", "judul": "THE SLEEPY SHOE", "ikon": "tidur",
    "tingkat": "wait", "x": 130, "skala": 0.62, "t": 1.6},
   {"cap": "SOON", "judul": "NO SALT AT ALL", "ikon": "sup",
    "tingkat": "soon", "x": 360, "skala": 0.62, "t": 3.4},
   {"cap": "NOW!!!", "judul": "THE BLANKET THIEF", "ikon": "pencuri",
    "tingkat": "now", "x": 590, "skala": 0.62, "t": 5.2}]},
 "mix": {"lufs": -16, "truePeakDb": -1}}
(H / "episode.json").write_text(json.dumps(episode, indent=1, ensure_ascii=False))

BUKTI = {
 "l01": ("s010", "nyala.easy", "lenteraApi", "One lit lantern with leaning flame in Arsy's hand, Bimo centre-right holding the identical dark lantern with both hands, moving boxes behind", "Chin high, certain one flame is plenty", "kuas-arsy"),
 "l02": ("s020", "tulis.tepuk", "sobekan", "Torn paper on the bench reads LIGHT BIMO'S LANTERN. ALONE. with a small flame drawing, patted onto the fence", "She fixes her ponytail and seals the solo contract", "kuas-arsy"),
 "l03": ("s030", "peta.angin", "lenteraApi", "Whole yard: sheet, leaves and flame all leaning one way, cat on fence rail, unlit string overhead, sky darkening", "She reads the windy yard like a map she owns", "kuas-arsy"),
 "l04": ("s040", "gelap.angkat", "lenteraApiBimo", "Bimo lifts his dark lantern, his house windows dark behind him, Arsy staring at her flame", "Hopeful and patient, waiting for her plan", "kuas-bimo"),
 "l05": ("s050", "lari.run", "lenteraApi", "First running step toward the porch, lantern swinging, Bimo left behind", "Instant certainty: speed will fix it", "kuas-arsy"),
 "l06": ("s060", "lari.rem", "lenteraApi", "Flame laid flat backwards against the run direction; Arsy brakes and cups it", "Shock that her own wind nearly killed it", "kuas-arsy"),
 "l07": ("s070", "mundur.mundur", "lenteraApi", "Arsy walks backwards, body shielding a small upright flame, Bimo following unsure", "Smug professional pride in the method", "kuas-arsy"),
 "l08": ("s080", "seprai.sentuh", "jubahSeprai", "Laundry sheet wraps Arsy's shoulders the instant Bimo shouts, lantern swung out", "Bimo warns one second too late", "kuas-bimo"),
 "l09": ("s090", "seprai.bangga", "jubahSeprai", "Arsy emerges wearing the sheet like a cape, proud face, flame smaller", "Denial as fashion statement", "kuas-arsy"),
 "l10": ("s100", "kucing.tatap", "lenteraApi", "Cat on the fence rail, paws on the rail, head and eyes tracking the swinging tassel, not the flame", "Poses unaware while the cat locks onto her tassel", "kuas-arsy"),
 "l11": ("s110", "kucing.tepuk", "lenteraApi", "Cat paw bats the tassel and the lantern spins; Arsy freezes cupping it; cat leaps fence to bench", "Indignant freeze around the spinning lantern", "kuas-arsy"),
 "l12": ("s130", "malam-pertama.firstNight", "lenteraApiBimo", "Bimo grips his dark lantern with both hands, moving boxes and dark house behind his shoulder", "Quiet truth, no begging", "kuas-bimo"),
 "l13": ("s140", "diam.bisik", "lenteraApi", "Arsy cups the spark with both hands and whispers to it; her hair tie slides off onto the bench", "Holding back tears, begging the spark", "kuas-arsy"),
 "l14": ("s160", "tolong.mengaku", "lenteraApi", "Arsy faces Bimo with shoulders down, spark between them, admitting she cannot do it alone", "The hardest sentence, said anyway", "kuas-arsy"),
 "l15": ("s160", "tolong.siap", "lenteraApiBimo", "Bimo straightens and steps into centre frame, ready", "Eager relief at being asked", "kuas-bimo"),
 "l16": ("s170", "tembok.tembok", "lenteraApi", "Bimo stands arms spread as a wall, Arsy behind him, flame upright exactly behind his body", "Directing again, but together now", "kuas-arsy"),
 "l17": ("s180", "sambung.sambung", "lenteraApiBimo", "Two lanterns meet after held silence; the flame catches across and Bimo's lantern lights before he speaks", "Delight as his lantern lights", "kuas-bimo"),
 "l18": ("s190", "gantung.taliNyala", "lenteraApiBimo", "Two lit lanterns hung, string lighting one by one, sheet-cape flapping, paper crossed out WE CARRIED IT.", "Warm pride, same words, new meaning", "kuas-arsy"),
 "l19": ("s200", "pilih.ajak", "lenteraApiBimo", "Three mission cards clipped to the lit string, caps and icons readable as each is named; Arsy glances to camera, Bimo beside her with lit lantern", "Inviting the audience to pick tomorrow", "kuas-arsy")}
pem = json.loads((H / "pembedahan.json").read_text())
pem.update({
 "premis": "On a windy dusk yard Arsy swears to light new neighbour Bimo's lantern alone with the only flame, and the wind, a laundry sheet and a cat nearly spend it before she asks for help.",
 "sebabAkibat": "Running makes her own wind, walking backwards wraps her in the sheet, the swinging tassel draws the cat's bat, and the flame falls to a spark; because Bimo's first night matters, Arsy admits she cannot do it alone, aims him as a wind wall, and the sheltered flame grows and catches across.",
 "imbalanVisual": "Two children in a dark yard under a lantern string lighting one by one, both lanterns lit, the sheet flapping like a cape on Arsy's back and the crossed-out mission paper on the fence.",
 "persetujuan": {
  "cerita": {"tanggal": "2026-12-27", "kutipan": "sekarang lu reproduksi video untuk gaya paper sama arsy"},
  "naskah": {"tanggal": "2026-12-27", "kutipan": "sekarang lu reproduksi video untuk gaya paper sama arsy + koreksi series: Arsy adalah series perjalanan dengan misi setiap hari dan ending menawarkan pilihan misi (CERITA.md); episode baru arsy-last-light mengikuti struktur itu, bukan recreate First Mission"},
  "still": None, "animatic": None},
 "kebutuhanBaru": {
  "tempat": ["halaman senja berangin satu set: jemuran+seprai depan-kiri, pagar diagonal+bangku tengah, teras bertangga+kardus pindahan+dinding rumah berjendela gelap belakang, tali lentera padam melintang di atas, pohon+semak+pot kanan; malam naik 0,55 ke 0,85"],
  "tokoh": ["Arsy (anak, terkunci)", "Bimo (anak tetangga baru, bocah warna ulang, rig kuas-bimo)",
            "kucing bersyal mustar di rel pagar lalu bangku"],
  "benda": ["lenteraApi x2 satu pemilik S.gestur.bawa cara jinjing, api meter taruhan fungsi murni t, rumbai sasaran kucing",
            "sobekan kertas misi LIGHT BIMO'S LANTERN. ALONE. dicoret WE CARRIED IT.",
            "jubahSeprai dipakai mulai s090 sesudah potongan", "ikatKuncir jatuh ke bangku s140",
            "kardus pindahan", "tali lentera menyala satu-satu"],
  "gerak": ["jinjing lentera api miring", "betulkan kuncir + tulis sobekan", "lari + rem + tangkup api",
            "jalan mundur perisai badan", "seprai membungkus bahu", "kucing menepuk rumbai + lompat pagar ke bangku",
            "tangkup percik dua tangan", "tembok angin dua tangan menyebar + geser beriringan",
            "pertemukan lentera, api menyambar", "gantung lentera + coret sobekan", "lirik kamera pilih misi"],
  "kamera": ["sedang diam hook setinggi dada anak", "dekat tulis", "luas diam tinggi peta halaman",
             "tracking menyamping lari lalu dekat continue", "sedang mundur/seprai/kucing lalu dekat continue",
             "dekat diam percik/malam-pertama/diam", "luas diam hampir gelap", "sedang tolong",
             "tracking pelan tembok", "dekat diam sambung", "luas diam gantung", "sedang diam pilih"],
  "kemampuanMesin": [
   "scene halaman-senja-misi terintegrasi: aset episode dipetakan ke aset sah registry (lenteraApi/lenteraApiBimo/ikatKuncir/jubahSeprai), kardus/kucing/tali-lentera unsur set bukan aset, elemen motivasi menutup seluruh aset tampilan tiap lakon",
   "kartuMisi format tools/kartu_episode.py (pilih tepat tiga kartu, mulaiFrame frame masuk s200, t titik kartu lakon pilih); overlay kartu sesudah render panggung sebelum mux, bunyi kertas-kibar di titik kartu yang sama; balas/sobekan/harga/catatan internal di catatanKartuMisi pembedahan ini",
   "teks sobekan kertas lewat jalur overlay kartu/kertas, bukan teks bebas panggung",
   "suara Bimo Affable Sled avocado_v2:qvd_01522 dipilih dari metadata katalog; contoh di your_files/voice-samples-2026-12-27/bimo/, telinga user final sebelum dikunci"]},
 "catatanKartuMisi": {
  "berikutnya": "now",
  "harga": {"wait": "Sepatu besar hilang semalaman", "soon": "Sup besok hambar total",
            "now": "Selimut hilang malam ini juga"},
  "balas": [
   {"tingkat": "soon", "judul": "NO SALT AT ALL", "ikon": "sup", "coret": "NOT PICKED",
    "akibat": "lucu: Arsy menabur garam yang tidak ada ke sup, membeku, lirik kamera, kartu jatuh ber cap NOT PICKED + satu kalimat ajakan memeriksa kartu yang tak dipilih"},
   {"tingkat": "wait", "judul": "THE SLEEPY SHOE", "ikon": "tidur", "coret": "NOT PICKED",
    "akibat": "menyentuh: sepatu kecil sendirian di bangku pagi hari, kartu + lirikan, tanpa kata"}],
  "sobekan": {"shotTulis": "s020", "isi": "LIGHT BIMO'S LANTERN. ALONE.",
              "shotCoret": "s190", "isiBaru": "WE CARRIED IT."},
  "catatan": "Internal: episode berikutnya NOW!!! THE BLANKET THIEF sudah ditentukan; jangan mengaku komentar yang menentukan."},
 "pakaiUlang": []})
for b in pem["baris"]:
    sid, motion, benda, tampak, reaksi, siapa = BUKTI[b["id"]]
    b.update({"informasiBaru": tampak.split(":")[0].split(";")[0],
              "shot": sid, "tampak": tampak, "motion": motion, "benda": benda,
              "reaksi": {"siapa": siapa, "apa": reaksi}})
pem["shotTanpaUcapan"] = [
 {"shot": "s120", "kejadian": "Api tinggal percik berdenyut di antara dua lentera; dua wajah mendekat, tanpa ucapan",
  "sesudah": "l11",
  "tampak": "Pulsing spark between the lit and dark lanterns, two faces leaning close, wind audible, music thinned",
  "motion": "percik.percik", "benda": "lenteraApi",
  "reaksi": {"siapa": "kuas-arsy", "apa": "holds still, afraid to breathe on the last spark"}},
 {"shot": "s150", "kejadian": "halaman hampir gelap, satu percik; Bimo selangkah mendekat, Arsy menoleh padanya, tanpa ucapan",
  "sesudah": "l13",
  "tampak": "Nearly dark yard, one spark; Bimo steps closer and Arsy turns to him: the decision to stop trying alone",
  "motion": "diam.menoleh", "benda": "lenteraApi",
  "reaksi": {"siapa": "kuas-bimo", "apa": "steps closer, ready before being asked"}}]
(H / "pembedahan.json").write_text(json.dumps(pem, indent=1, ensure_ascii=False))
print("episode.json + pembedahan.json ditulis,", len(shots), "shot,",
      sum(s["durationFrames"] for s in shots), "frame rencana =",
      round(sum(s["durationFrames"] for s in shots) / 24, 2), "dtk")
