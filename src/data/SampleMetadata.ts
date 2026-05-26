import { SongAnalysisResponse } from "../types";

export interface SampleSongItem {
  id: string;
  title: string;
  artist: string;
  genre: string;
  length: string;
  result: SongAnalysisResponse;
}

export const sampleSongs: SampleSongItem[] = [
  {
    id: "sample-synthwave",
    title: "Midnight Drive (Vapor Waves)",
    artist: "Synth Explorer (80s Inspired)",
    genre: "Electronic / Synthwave",
    length: "0:45 Demo",
    result: {
      title: "Midnight Drive",
      artist: "Synth Explorer",
      genre: "Electronic",
      subgenres: ["Synthwave", "Retrowave", "Dreamwave", "Electroclash"],
      tempoBpm: 118,
      keyScale: "G minor",
      moodVibe: ["Nostalgic", "Energetic", "Futuristic", "Late-night", "Retro-futurism"],
      instruments: ["Analog Synthesizers", "Drum Machine (Linndrum)", "Slap Bass Synth", "Chorsu Lead Guitar"],
      commentaryJa: "1980年代のアナログ電子音楽に対する愛が深く注ぎ込まれた、珠玉のシンセウェーブ・インストゥルメンタル。全体を牽引する力強い4つ打ちのドラムマシンのビートに、どこか哀愁を帯びたシンセサイザーのメロディラインが美しく交差します。中盤からのアグレッシブなベースラインと、レイヤーされたコード進行は、まるで深夜のハイウェイを疾走しているかのような冷涼でスリリングな空間を作り出しています。\n\nダイナミクスの展開が非常にスマートで、コーラス（サビ）における壮大なアッパーコードの波はリスナーを陶酔へと誘います。シンプルなリズムアプローチでありながら、フィルターの開閉やモジュレーションのコントロールによって飽きさせることなく極上のレトロ・フューチャー体験を提供しています。",
      commentaryEn: "An exceptional synthwave instrumental that pays gorgeous tribute to the analog electronic sounds of the 1980s. Driven by a robust, steady four-on-the-floor drum machine beat, nostalgic synthesizer melody lines intersect with elegant melancholy. The aggressive slap synth bassline and layered chord progressions that emerge in the midsection paint a cold, thrilling atmosphere reminiscent of a late-night drive down an endless highway.\n\nThe dynamic buildup is highly refined; the arrival of the chorus introduces majestic, soaring uppercase chords that wrap the listener in pure sonic euphoria. While adhering to safe, rhythmic constraints, the masterfully automated filter sweeps and pitch modulations ensure the retro-futuristic journey remains incredibly dynamic and evocative from start to finish.",
      structure: [
        {
          section: "Intro",
          timeRange: "0:00 - 0:08",
          descriptionJa: "静かなローパスフィルターがかかったドラムが入流し、ゆっくりとメインベースが立ち上がる。",
          descriptionEn: "Quiet low-pass filtered drums enter as the core pumping bassline slowly builds."
        },
        {
          section: "Theme Verse",
          timeRange: "0:08 - 0:22",
          descriptionJa: "メインのアルペジオシンセサイザーとパッドコードが展開。爽快な疾走感が芽生える。",
          descriptionEn: "Primary arpeggiator synth and airy pad chords unfold, initiating the driving momentum."
        },
        {
          section: "Main Drop / Chorus",
          timeRange: "0:22 - 0:38",
          descriptionJa: "ドラムのフィル、きらびやかなリードが現れ、ステレオ音像が左右に大きく展開する本作のハイライト。",
          descriptionEn: "A bright drum fill introduces shimmering lead synths, expanding the stereo width into the track's magnificent climax."
        },
        {
          section: "Outro",
          timeRange: "0:38 - 0:45",
          descriptionJa: "徐々にドラムとリードシンセが減衰し、フィルターが閉じていき夜空へ溶け込むようにフェードアウト。",
          descriptionEn: "Drums and lead synths gradually decay, closing filters to melt smoothly into the background."
        }
      ],
      recommendedSceneJa: "プログラミングや夜間のデスクワーク中、あるいはカーゲーム・映像カットのアクション編集BGMに最適です。",
      recommendedSceneEn: "Perfect aesthetic accompaniment for dark-room coding, retro driving games, or indie cyberpunk film edits.",
      productionNotesJa: "ローエンドのサイドチェーンエフェクトが効いたキックとベースが抜群の立体感を生んでいます。1k-3kHzのミッドハイレンジに心地よいレゾナンスの歪みがあります。",
      productionNotesEn: "Highly defined side-chain compression between the kick and low-end bass creates impressive pulsing depth. Warm analog saturation sparkles around the 1k-3kHz frequency bands."
    }
  },
  {
    id: "sample-lofi",
    title: "Rainy Afternoon Piano Lounge",
    artist: "Prism Leaves (Chillhop)",
    genre: "Jazz Fusion / Chillhop",
    length: "0:30 Demo",
    result: {
      title: "Rainy Afternoon Piano Lounge",
      artist: "Prism Leaves",
      genre: "Lofi Hip Hop / Chillhop",
      subgenres: ["Chillhop", "Jazz Lofi", "Amoebic Ambient", "Downtempo"],
      tempoBpm: 76,
      keyScale: "C Major / A minor",
      moodVibe: ["Cozy", "Serene", "Melancholy", "Calming", "Warm", "Rainy-day"],
      instruments: ["Fender Rhodes Electric Piano", "Muted Jazz Guitar", "Vinyl Crackle Noises", "Acoustic Double Bass"],
      commentaryJa: "雨の日の窓辺を思わせる、暖かく包み込むようなチルホップ・ビート。繊細なレコード盤のノイズを背景に、極めて上質なフェンダー・ローズ・電子ピアノが静かに奏でる即興的なジャズコードが、心地よい安らぎとノスタルジーをもたらします。ミュートされたジャズギターの対旋律と、ゆったりと沈み込むようなアップライトベースの掛け合いが、楽曲に豊かな音楽的奥行きを与えています。\n\n音量は抑えめに設計されており、音楽的主張をしすぎず、部屋の空気を優しく潤すアロマのような存在感を持っています。スネアのクローズド・リムショット音と暖かなアタックのないキックが、完璧なローファイのスイングフィールを生み出しています。",
      commentaryEn: "A warm, enveloping chillhop track designed to evoke a peaceful glance outside a rain-streaked window. Framed by a gentle vinyl crackle, pristine Rhodes electric piano chords chime down improvisational jazz progressions that trigger deep comfort. The interplay between muted jazz guitar harmonies and a languid double bass imbues the entire arrangement with organic musical density.\n\nCrafted with a soft dynamic ceiling, this song acts as acoustic aromatherapy, texturing the air without overwhelming the senses. The lazy swing of the rimshot snares paired with pillowy, attack-less kicks creates an impeccable lofi rhythmic groove.",
      structure: [
        {
          section: "Acoustic Warmup",
          timeRange: "0:00 - 0:06",
          descriptionJa: "レコードのプチプチノイズと共に、ゆっくりとミュートギターの単音爪弾きがアンビエンスに溶け出す。",
          descriptionEn: "Ambient vinyl crackles fade in as muted electric guitar motifs gently drift through space."
        },
        {
          section: " Rhodes Entrance",
          timeRange: "0:06 - 0:20",
          descriptionJa: "暖かいエレピ（ローズ）のテンションコードが主体となり、遅れてキックとリムショットのビートが加わる。",
          descriptionEn: "Lush Rhodes electric piano block chords take focus, welcomed by a casual, dusty boom-bap rhythm."
        },
        {
          section: "Guitar Bridge",
          timeRange: "0:20 - 0:30",
          descriptionJa: "エレピがコード進行を保つ中、ジャジーなミュートギターソロが加わり、対話するように安らぎを深める。",
          descriptionEn: "A subtle jazz hybrid guitar solo dialogues with the Rhodes, deepening the sense of tranquility and comfort."
        }
      ],
      recommendedSceneJa: "読書の秋、寝かしつけ前のベッドルーム、静かなカフェでの読書、または心を落ち着かせるマインドフルネス呼吸セッションに。",
      recommendedSceneEn: "The ultimate background companion for physical reading, pre-sleep wind-down, rainy day cafes, or meditative breathing routines.",
      productionNotesJa: "意図的な超高音域（ローパス）のカットにより、レコードのような温もり。ドラムビート全体に10-15%ほどのスイング比率がかけられているようです。",
      productionNotesEn: "Carefully placed high-cut filters attenuate clinical treble frequencies to cultivate warm analog texturing. Drums are quantized with an approximate 10-15% swing parameter range."
    }
  }
];
