import type { Lang } from '$lib/i18n';

export interface Project {
	title: string;
	description: string;
	descriptionIt?: string;
	techTags: string[];
	githubUrl: string;
	image?: string;
	accentColor?: string;
	isHackathonWinner?: boolean;
	isWip?: boolean;
	/** Never ask the GitHub API for the stars (private repo: the call would just 404) */
	skipStars?: boolean;
	/** 3 = in the carousel and the biggest mosaic tile, 2 and the default = the other sizes (see the mosaic) */
	importance?: 2 | 3;
	/** The cover was made with an image generator: its mosaic tile stays small */
	aiCover?: boolean;
	/** Headline result, only when verified (README/CV) */
	metric?: string;
	externalLink?: {
		url: string;
		type: 'demo' | 'download' | 'youtube' | 'hackathon';
		icon: string;
	};
	stars?: number;
	starsLoaded?: boolean;
}

export const cardGradients = [
	'linear-gradient(135deg, #0d1b2a 0%, #0f3460 100%)',
	'linear-gradient(135deg, #1a0533 0%, #2d1b69 100%)',
	'linear-gradient(135deg, #0f0c29 0%, #302b63 100%)',
	'linear-gradient(135deg, #0a1628 0%, #1e3a5f 100%)',
	'linear-gradient(135deg, #1a1f3a 0%, #4a1f6b 100%)',
	'linear-gradient(135deg, #0d1117 0%, #1b3a4b 100%)',
	'linear-gradient(135deg, #0a0e27 0%, #1f2d4a 100%)'
];

export const projects: Project[] = [
	{
		title: 'WattLurks',
		importance: 3,
		description:
			'<strong>Online co-op horror for 1–4 players</strong>, built in <strong>Unity</strong>: a crew of electricians must restore power in dangerous, procedurally generated buildings — and sometimes the dark hides something.<br><strong>Design pillars:</strong><ul><li><strong>Light is progress and protection</strong> — a realtime lighting model and a <code>DarknessService</code> that estimates the light level for AI and hazards</li><li><strong>Talking is mandatory</strong> — split information, in-house <strong>proximity voice chat</strong> and walkie-talkies</li><li><strong>Failure is funny</strong>, and no two buildings are the same (seeded generation)</li></ul><strong>Tech:</strong> host-authoritative networking with <strong>FishNet</strong> and Steam P2P; deterministic generation from a shared seed; the electrical system in pure C# with EditMode tests; host-only AI state machines; modular Assembly Definitions; zero-cost, sellable-license stack only. Currently in development.',
		techTags: ['C#', 'Unity', 'FishNet', 'Steam', 'Multiplayer'],
		descriptionIt:
			"<strong>Horror co-op online per 1–4 giocatori</strong>, sviluppato in <strong>Unity</strong>: una squadra di elettricisti deve ripristinare la corrente in edifici pericolosi generati proceduralmente — e a volte il buio nasconde qualcosa.<br><strong>Pilastri di design:</strong><ul><li><strong>La luce è progresso e protezione</strong> — illuminazione realtime e un <code>DarknessService</code> che stima il livello di luce per IA e pericoli</li><li><strong>Comunicare è obbligatorio</strong> — informazioni divise, <strong>voce di prossimità</strong> fatta in casa e walkie-talkie</li><li><strong>Il fallimento fa ridere</strong>, e non ci sono mai due edifici uguali (generazione da seed)</li></ul><strong>Tecnologia:</strong> rete con host autoritativo su <strong>FishNet</strong> e Steam P2P; generazione deterministica da un seed condiviso; sistema elettrico in C# puro con test EditMode; macchine a stati dell'IA solo sull'host; Assembly Definition modulari; solo strumenti a costo zero con licenza che permette la vendita. Attualmente in sviluppo.",
		githubUrl: 'https://github.com/GiuseppeBellamacina/WattLurks',
		image: '/assets/projects/wattlurks.webp',
		isWip: true,
		aiCover: true,
		skipStars: true // private repo
	},
	{
		title: 'omniboard',
		importance: 2,
		description:
			"A <strong>Claude Code plugin</strong> that shows where the agent is in its plan, and lets you <strong>change the plan while it works</strong>.<br><strong>What it does:</strong><ul><li><strong>Live board</strong> — a local web page with the plan as an outline: edit any step in place, add micro-steps, skip, restore and reorder; parallel steps sit in one block, finished work is locked</li><li><strong>Steering</strong> — every edit reaches the agent exactly once, on its next action; it cannot close the plan while a step you added is still open</li><li><strong>Activity</strong> — the subagents and background tasks running right now, and one row above the prompt with progress, cost, agent time and tokens</li><li><strong>Statistics</strong> — sessions, cost, tokens and agent time per project, sparklines, a stacked daily chart and a 12-week activity map, with past sessions imported from the transcripts</li></ul><strong>Tech:</strong> TypeScript/TSX hooks on Claude Code's plugin API (a tool the agent calls, UI above the prompt, tool-result context), a dependency-free Node server bound to 127.0.0.1 behind a random token, and a self-contained board page with light and dark themes.",
		techTags: ['TypeScript', 'Claude Code', 'Node.js', 'SVG', 'AI Agents'],
		descriptionIt:
			"Un <strong>plugin per Claude Code</strong> che mostra a che punto è l'agente nel suo piano e permette di <strong>cambiare il piano mentre lavora</strong>.<br><strong>Cosa fa:</strong><ul><li><strong>Board dal vivo</strong> — una pagina web locale con il piano come outline: si modifica ogni step sul posto, si aggiungono micro-step, si salta, si ripristina e si riordina; gli step paralleli stanno in un blocco, il lavoro finito è bloccato</li><li><strong>Controllo</strong> — ogni modifica arriva all'agente una volta sola, alla sua azione successiva; non può chiudere il piano finché resta aperto uno step aggiunto da te</li><li><strong>Attività</strong> — i subagent e i task in background attivi in quel momento, e una riga sopra il prompt con avanzamento, costo, tempo e token</li><li><strong>Statistiche</strong> — sessioni, costo, token e tempo per progetto, sparkline, grafico giornaliero a strati e mappa di attività di 12 settimane, con l'import delle sessioni passate dai transcript</li></ul><strong>Tecnologia:</strong> hook TypeScript/TSX sull'API dei plugin di Claude Code (un tool chiamato dall'agente, UI sopra il prompt, contesto nei risultati dei tool), un server Node senza dipendenze legato a 127.0.0.1 dietro un token casuale, e una pagina della board autonoma con tema chiaro e scuro.",
		githubUrl: 'https://github.com/GiuseppeBellamacina/omniboard',
		image: '/assets/projects/omniboard.webp'
	},
	{
		title: 'PitWall AI',
		importance: 3,
		description:
			'An <strong>AI Formula 1 race engineer</strong>, real-time and fully local: real Grands Prix from <strong>OpenF1</strong> are replayed in an endless playlist through a Docker microservice pipeline.<br><strong>How it works:</strong><ul><li><strong>Streaming</strong> — every race is republished on <strong>Kafka</strong> (KRaft); <strong>Spark Structured Streaming</strong> computes gaps, tyre degradation, undercut, pit probability and DRS-range battles</li><li><strong>Commentary</strong> — a local LLM (<strong>Ollama</strong>, Gemma) narrates the race in Italian, paced by the voice (Piper / Chatterbox TTS, voice cloning)</li><li><strong>Race engineer</strong> — a tool-calling agent answers questions like <em>"who is at risk of the undercut?"</em> from live data</li><li><strong>3D world</strong> — the track rebuilt in the real place from satellite imagery, terrain and OSM buildings, with a TV-style camera director, onboard HUD and ghost lap</li></ul><strong>Architecture:</strong> event-driven choreography on a race-lifecycle topic, CQRS views, circuit breaker with template fallback, DLQ, competing consumers. Bun gateway + React/three.js UI, Logstash → Elasticsearch → Kibana for history and dashboards.',
		techTags: ['Kafka', 'Spark', 'Ollama', 'Three.js', 'React', 'Docker'],
		descriptionIt:
			'Un <strong>ingegnere di pista di Formula 1 basato su AI</strong>, in tempo reale e completamente locale: Gran Premi reali da <strong>OpenF1</strong> rigiocati in una playlist infinita attraverso una pipeline di microservizi Docker.<br><strong>Come funziona:</strong><ul><li><strong>Streaming</strong> — ogni gara viene ripubblicata su <strong>Kafka</strong> (KRaft); <strong>Spark Structured Streaming</strong> calcola distacchi, degrado delle gomme, undercut, probabilità di pit stop e duelli in zona DRS</li><li><strong>Telecronaca</strong> — un LLM locale (<strong>Ollama</strong>, Gemma) racconta la gara in italiano, al ritmo della voce (TTS Piper / Chatterbox, con clonazione vocale)</li><li><strong>Race engineer</strong> — un agente con tool calling risponde a domande come <em>"chi rischia l\'undercut?"</em> sui dati live</li><li><strong>Mondo 3D</strong> — il circuito ricostruito nel luogo reale da immagini satellitari, rilievo ed edifici OSM, con regia televisiva automatica, HUD onboard e ghost lap</li></ul><strong>Architettura:</strong> coreografia event-driven su un topic di ciclo di vita della gara, viste CQRS, circuit breaker con fallback a template, DLQ, competing consumers. Gateway Bun + UI React/three.js, Logstash → Elasticsearch → Kibana per storico e dashboard.',
		githubUrl: 'https://github.com/GiuseppeBellamacina/Pitwall-AI',
		image: '/assets/projects/pitwall.webp'
	},
	{
		title: 'Babbol',
		importance: 2,
		description:
			'Android app for Italian adults who want to go from "school" English (<strong>A2</strong>) to a real <strong>B2</strong>, across reading, listening, writing and speaking.<br><strong>The course:</strong><ul><li><strong>Placement test</strong>, then 3 levels × 10 units, each with 7 lessons (grammar, vocabulary, reading, listening, real-life situation, writing &amp; speaking, test)</li><li><strong>Exam simulations</strong> in the style of A2 Key, B1 Preliminary and B2 First, timed, with an indicative Cambridge-scale estimate</li><li>Dozens of exercise types: key word transformation, word formation, cloze, multi-voice listening, dictation, spoken answers…</li><li><strong>Spaced repetition</strong> (1–60 days), grammar sheets, dictionary, phrasal verbs, false friends</li></ul><strong>Tech:</strong> dependency-free HTML/CSS/JS in a native Android WebView shell with phone <strong>TTS</strong> and speech recognition (no paid APIs). Accounts, progress sync and lesson content on <strong>Supabase</strong> (RLS, delta updates by revision), so new content ships without publishing a new app version. End-to-end tested in a headless browser, built entirely in Docker.',
		techTags: ['Android', 'Supabase', 'JavaScript', 'PostgreSQL'],
		descriptionIt:
			"App Android per adulti italiani che vogliono passare da un inglese \"scolastico\" (<strong>A2</strong>) a un <strong>B2</strong> vero, in lettura, ascolto, scrittura e parlato.<br><strong>Il corso:</strong><ul><li><strong>Test d'ingresso</strong>, poi 3 livelli × 10 unità, ognuna con 7 lezioni (grammatica, lessico, lettura, ascolto, situazione reale, scrittura e parlato, test)</li><li><strong>Simulazioni d'esame</strong> in stile A2 Key, B1 Preliminary e B2 First, a tempo, con stima indicativa sulla scala Cambridge</li><li>Decine di tipi di esercizio: key word transformation, word formation, cloze, ascolti a più voci, dettati, risposte orali…</li><li><strong>Ripetizione spaziata</strong> (1–60 giorni), schede di grammatica, dizionario, phrasal verbs, falsi amici</li></ul><strong>Tecnologia:</strong> HTML/CSS/JS senza dipendenze in un guscio Android nativo (WebView) con <strong>TTS</strong> e riconoscimento vocale del telefono (nessuna API a pagamento). Account, sincronizzazione dei progressi e contenuti delle lezioni su <strong>Supabase</strong> (RLS, aggiornamenti delta per revisione), così i nuovi contenuti arrivano senza pubblicare una nuova versione dell'app. Test end-to-end in un browser headless, build interamente in Docker.",
		githubUrl: 'https://github.com/GiuseppeBellamacina/babbol',
		image: '/assets/projects/babbol.webp'
	},
	{
		title: 'Payslip Lens',
		importance: 2,
		description:
			'A <strong>local, reactive dashboard</strong> for your own <strong>PDF payslips</strong>: it reads them from a folder, extracts the data into a project SQLite database and shows it in an animated React dashboard — add, edit or remove a PDF and it updates by itself.<br><strong>What it shows:</strong><ul><li><strong>Overview</strong> — monthly net pay, comparison with the previous month, where the gross goes (net, contributions, income tax), trend, missing months and anomalies</li><li><strong>Salary, leave and changes</strong> — month-by-month breakdown, holiday/leave balances, and what changed between one payslip and the next</li></ul><strong>Privacy first:</strong> no personal data in the repo, the parser stores only economic and contract values, and a pre-commit hook blocks PDFs, databases, IBANs and tax codes. Totals that do not add up surface as anomalies instead of vanishing.<br><strong>Stack:</strong> Node + TypeScript, <code>node:sqlite</code>, Hono, chokidar, pdfjs-dist · React, Vite, Tailwind, Motion, Recharts.',
		techTags: ['TypeScript', 'React', 'Node.js', 'SQLite', 'Hono'],
		descriptionIt:
			'Una <strong>dashboard locale e reattiva</strong> per i propri <strong>cedolini in PDF</strong>: li legge da una cartella, estrae i dati in un database SQLite di progetto e li mostra in una dashboard React animata — se aggiungi, modifichi o togli un PDF si aggiorna da sola.<br><strong>Cosa mostra:</strong><ul><li><strong>Panoramica</strong> — netto del mese, confronto col precedente, dove va il lordo (netto, contributi, IRPEF), andamento, mesi mancanti e anomalie</li><li><strong>Stipendio, ferie e cambiamenti</strong> — scomposizione mese per mese, saldi di ferie e permessi, e cosa è cambiato da un cedolino al successivo</li></ul><strong>Privacy prima di tutto:</strong> nessun dato personale nel repository, il parser salva solo valori economici e contrattuali, e un hook pre-commit blocca PDF, database, IBAN e codici fiscali. I totali che non quadrano compaiono come anomalie invece di sparire.<br><strong>Stack:</strong> Node + TypeScript, <code>node:sqlite</code>, Hono, chokidar, pdfjs-dist · React, Vite, Tailwind, Motion, Recharts.',
		githubUrl: 'https://github.com/GiuseppeBellamacina/payslip-lens',
		image: '/assets/projects/payslip-lens.webp'
	},
	{
		title: 'ClusterControl',
		importance: 2,
		description:
			'An <strong>Android app</strong> to drive a <strong>SLURM</strong> job chain on a university GPU cluster from the phone, built for the neuro-symbolic T2G pipeline.<br><strong>Features:</strong><ul><li><strong>Dashboard</strong> — active job with completion %, live ETA, loss and reward charts, countdown to the next tick</li><li><strong>Queue</strong> — drag-and-drop reorder, swipe to delete with undo, pause and kill; jobs that hit the time limit or crash are resumed automatically</li><li><strong>Automations</strong> — background ticks and script sync with WorkManager, even with the app closed</li><li><strong>Security</strong> — biometric lock, secrets in the Android Keystore, nothing about a cluster built into the app</li></ul><strong>Tech:</strong> the cluster accepts ssh only from the university network, so the app implements the <strong>SSTP VPN in userspace</strong>: the tunnel exists only while the app talks to the cluster and carries nothing else. Training progress comes from <strong>runstatus</strong> files, not log parsing. Kotlin, Docker builds, JVM screenshot tests.',
		techTags: ['Kotlin', 'Android', 'SLURM', 'SSH', 'VPN'],
		descriptionIt:
			"Una <strong>app Android</strong> per pilotare dal telefono una catena di job <strong>SLURM</strong> su un cluster GPU universitario, costruita per la pipeline neuro-symbolic T2G.<br><strong>Funzionalità:</strong><ul><li><strong>Dashboard</strong> — job attivo con % di completamento, ETA live, grafici di loss e reward, conto alla rovescia al prossimo tick</li><li><strong>Coda</strong> — riordino con drag and drop, swipe per eliminare con annulla, pausa e kill; i job che raggiungono il limite di tempo o vanno in crash vengono ripresi in automatico</li><li><strong>Automazioni</strong> — tick e sincronizzazione degli script in background con WorkManager, anche ad app chiusa</li><li><strong>Sicurezza</strong> — blocco biometrico, segreti nel Keystore di Android, nessun dato di un cluster incorporato nell'app</li></ul><strong>Tecnologia:</strong> il cluster accetta ssh solo dalla rete universitaria, quindi l'app implementa la <strong>VPN SSTP in userspace</strong>: il tunnel esiste solo mentre l'app parla col cluster e non trasporta altro. L'avanzamento del training arriva dai file di <strong>runstatus</strong>, senza parsing dei log. Kotlin, build in Docker, test di screenshot su JVM.",
		githubUrl: 'https://github.com/GiuseppeBellamacina/cluster-control-android',
		image: '/assets/projects/cluster-control.webp'
	},
	{
		title: 'runstatus',
		description:
			'A <strong>status file written by the training while it runs</strong>, read by a monitor (app, dashboard, script) with no log parsing. Generic: SFT, RL (GRPO/PPO), eval and custom loops.<br><strong>Features:</strong><ul><li><strong>Integrations</strong> — a HuggingFace Trainer / TRL callback, a <strong>wandb</strong> hook (also offline) and a manual API</li><li><strong>Fail-safe writes</strong> — atomic, throttled, with decimated series for charts, best/average/moving-average per metric and automatic cleanup of old files</li><li><strong>CLI</strong> — <code>python -m runstatus show --watch</code> renders progress, sparklines and events in the terminal</li></ul>Standard library only (<code>transformers</code> and <code>wandb</code> optional). It is the monitoring backbone of ClusterControl.',
		techTags: ['Python', 'HuggingFace', 'wandb', 'RL', 'CLI'],
		descriptionIt:
			'Un <strong>file di stato scritto dal training mentre gira</strong>, letto da un monitor (app, dashboard, script) senza parsing dei log. Generico: SFT, RL (GRPO/PPO), eval e loop custom.<br><strong>Funzionalità:</strong><ul><li><strong>Integrazioni</strong> — callback per HuggingFace Trainer / TRL, hook <strong>wandb</strong> (anche offline) e API manuale</li><li><strong>Scritture fail-safe</strong> — atomiche, con throttling, serie decimate per i grafici, best/media/media mobile per metrica e pulizia automatica dei vecchi file</li><li><strong>CLI</strong> — <code>python -m runstatus show --watch</code> mostra avanzamento, sparkline ed eventi nel terminale</li></ul>Solo libreria standard (<code>transformers</code> e <code>wandb</code> opzionali). È la base del monitoraggio di ClusterControl.',
		githubUrl: 'https://github.com/GiuseppeBellamacina/runstatus'
	},
	{
		title: 'cosmic-plugins',
		importance: 2,
		description:
			'My <strong>Claude Code plugin marketplace</strong>: a set of plugins that make working with the agent more visible and controllable.<br><strong>Plugins:</strong><ul><li><strong>omniboard</strong> — live, editable plan board and session statistics</li><li><strong>prompt-queue</strong> — queue or interrupt messages sent while Claude works</li><li><strong>setup-sync</strong> — move your whole Claude Code setup to a new machine</li><li><strong>pr-review-helper</strong> — find unreviewed PRs and post reviews you confirm first</li><li><strong>sound-alerts</strong>, <strong>downtime</strong>, <strong>session-manager</strong>, <strong>plugin-presets</strong> — notification sounds, things to do while Claude works, session management and switchable presets</li></ul>Install with <code>/plugin marketplace add GiuseppeBellamacina/cosmic-plugins</code>. Also ships <strong>cosmic-skills</strong>: an epic flow (epic + sub-issues + branches) and a plugin updater.',
		techTags: ['TypeScript', 'Claude Code', 'Plugins', 'Node.js', 'AI Agents'],
		descriptionIt:
			"Il mio <strong>marketplace di plugin per Claude Code</strong>: un insieme di plugin che rendono il lavoro con l'agente più visibile e controllabile.<br><strong>Plugin:</strong><ul><li><strong>omniboard</strong> — board del piano modificabile dal vivo e statistiche di sessione</li><li><strong>prompt-queue</strong> — accoda o interrompi i messaggi inviati mentre Claude lavora</li><li><strong>setup-sync</strong> — sposta tutto il tuo setup di Claude Code su una nuova macchina</li><li><strong>pr-review-helper</strong> — trova PR senza review e pubblica review che confermi prima</li><li><strong>sound-alerts</strong>, <strong>downtime</strong>, <strong>session-manager</strong>, <strong>plugin-presets</strong> — suoni di notifica, qualcosa da fare mentre Claude lavora, gestione delle sessioni e preset commutabili</li></ul>Si installa con <code>/plugin marketplace add GiuseppeBellamacina/cosmic-plugins</code>. Include anche <strong>cosmic-skills</strong>: un flusso a epiche (epic + sub-issue + branch) e un aggiornatore di plugin.",
		githubUrl: 'https://github.com/GiuseppeBellamacina/cosmic-plugins',
		image: '/assets/projects/cosmic-plugins.webp'
	},
	{
		title: 'profile-forge',
		importance: 3,
		description:
			'<strong>One animated card for your GitHub profile README</strong>: rank, stats, streaks, top languages, trophies and contribution heatmap in a single design that never breaks.<br><strong>How it works:</strong><ul><li>A scheduled <strong>GitHub Action</strong> in your profile repo fetches your data through the <strong>GraphQL API</strong>, renders dark/light <strong>SVG</strong> cards and commits them — no server, no shared rate limits</li><li>Ranks E → S+ (animated top 1%), classic trophies plus 66 secret ones, a snake that eats your heatmap, 13 avatar frames, 73 themes, 8 languages</li><li>Zero runtime dependencies (Node ≥ 20); optional PNG/GIF export from the same animation timeline</li></ul><strong>Web configurator</strong> (React + TypeScript + Vite): live preview with the real renderer, theme gallery, drag-and-drop free grid, presets, shareable links, and one-click publish of config, workflow and assets to your repo after a GitHub sign-in (Cloudflare Worker OAuth).',
		techTags: ['Node.js', 'GitHub Actions', 'SVG', 'GraphQL', 'React', 'TypeScript'],
		descriptionIt:
			"<strong>Un'unica card animata per il README del profilo GitHub</strong>: rank, statistiche, streak, linguaggi principali, trofei e heatmap dei contributi in un solo design che non si rompe mai.<br><strong>Come funziona:</strong><ul><li>Una <strong>GitHub Action</strong> pianificata nel repo del profilo legge i dati tramite l'<strong>API GraphQL</strong>, genera le card <strong>SVG</strong> dark/light e le committa — nessun server, nessun rate limit condiviso</li><li>Rank da E a S+ (top 1% animato), trofei classici più 66 segreti, un serpente che mangia la heatmap, 13 cornici per l'avatar, 73 temi, 8 lingue</li><li>Zero dipendenze a runtime (Node ≥ 20); export opzionale PNG/GIF dalla stessa timeline di animazione</li></ul><strong>Configuratore web</strong> (React + TypeScript + Vite): anteprima live con il renderer reale, galleria dei temi, griglia libera con drag-and-drop, preset, link condivisibili e pubblicazione in un clic di config, workflow e asset nel tuo repo dopo il login GitHub (OAuth tramite Cloudflare Worker).",
		githubUrl: 'https://github.com/GiuseppeBellamacina/profile-forge',
		externalLink: {
			url: 'https://giuseppebellamacina.github.io/profile-forge-configurator/',
			type: 'demo',
			icon: 'fas fa-external-link-alt'
		},
		image: '/assets/projects/profile-forge.webp'
	},
	{
		title: 'Let It Flyppen',
		importance: 2,
		description:
			"Five simulated <strong>fruit-fly brains</strong>, one per instrument (drums, bass, guitar, synth, vocals), learn to play Tame Impala's <em>Let It Happen</em> on a 3D stage in the browser.<br><strong>How it works:</strong><ul><li><strong>Brain</strong> — the <strong>FlyWire v783 connectome</strong> (139k neurons, 15M synapses) run as a leaky integrate-and-fire model on the GPU, pruned to the ~1,700 neurons the input can actually drive, in real time</li><li><strong>Ears</strong> — the 1,055 Johnston's organ neurons receive a spike code for the position in the song</li><li><strong>Learning</strong> — the connectome is frozen; only a linear readout from 616 output neurons is fitted online with <strong>recursive least squares</strong>: rehearsal 1 is chaos, rehearsal 2 reaches F1 ≈ 1.0</li><li><strong>Notes</strong> — extracted from the mp3 with <strong>Demucs</strong> stem separation and <strong>basic-pitch</strong> transcription</li></ul><strong>Stage:</strong> Three.js 3D venue and Tone.js audio over WebSocket, with live F1 per member, piano roll, output-neuron raster and learning chart.",
		techTags: ['PyTorch', 'Connectome', 'Spiking NN', 'Three.js', 'Tone.js', 'Demucs'],
		descriptionIt:
			"Cinque <strong>cervelli di moscerino</strong> simulati, uno per strumento (batteria, basso, chitarra, synth, voce), imparano a suonare <em>Let It Happen</em> dei Tame Impala su un palco 3D nel browser.<br><strong>Come funziona:</strong><ul><li><strong>Cervello</strong> — il <strong>connettoma FlyWire v783</strong> (139k neuroni, 15M sinapsi) eseguito come modello leaky integrate-and-fire su GPU, ridotto ai ~1.700 neuroni che l'input riesce davvero ad attivare, in tempo reale</li><li><strong>Orecchie</strong> — i 1.055 neuroni dell'organo di Johnston ricevono un codice a spike della posizione nel brano</li><li><strong>Apprendimento</strong> — il connettoma è congelato; si addestra solo un readout lineare dai 616 neuroni di output, online con <strong>recursive least squares</strong>: la prova 1 è caos, la prova 2 arriva a F1 ≈ 1.0</li><li><strong>Note</strong> — estratte dall'mp3 con separazione delle tracce <strong>Demucs</strong> e trascrizione <strong>basic-pitch</strong></li></ul><strong>Palco:</strong> venue 3D in Three.js e audio Tone.js via WebSocket, con F1 live per membro, piano roll, raster dei neuroni di output e grafico dell'apprendimento.",
		githubUrl: 'https://github.com/GiuseppeBellamacina/let-it-flyppen',
		image: '/assets/projects/let-it-flyppen.webp'
	},
	{
		title: 'Neuro-Symbolic T2G',
		importance: 3,
		metric: 'ROUGE-L 0.137 → 0.974',
		description:
			'Neuro-symbolic <strong>Text-to-Gloss</strong> translation: a small LLM (<strong>Qwen2.5-0.5B</strong>) learns to turn English sentences into <strong>ASL gloss sequences</strong>.<br><strong>Key ideas:</strong><ul><li><strong>Constrained decoding</strong> — a <code>LogitsProcessor</code> backed by a dual-root token <strong>Trie</strong> masks every non-gloss token, so the model can only emit valid glosses (~15K vocabulary)</li><li><strong>GRPO</strong> reinforcement learning with <strong>deterministic rule-based rewards</strong> (ROUGE-L, BLEU-4, gloss order, RECIPE-inspired verifier scaling, format, repetition) — no neural reward model</li><li><strong>SFT → GRPO</strong> pipeline with LoRA / 4-bit QLoRA, fitting in ~11 GB VRAM</li></ul><strong>Research setup:</strong> 15-cell ablation matrix (baselines, SFT, GRPO, reward/loss/decoding ablations), four datasets (ASLG-PC12, RWTH-PHOENIX-Weather 2014T, WOS-46985, CoNLL-2003), SLURM cluster pipeline with live monitoring, W&B logging and a pytest suite.',
		techTags: ['GRPO', 'SFT', 'Constrained Decoding', 'TRL', 'Unsloth', 'LoRA'],
		descriptionIt:
			'Traduzione neuro-simbolica <strong>Text-to-Gloss</strong>: un piccolo LLM (<strong>Qwen2.5-0.5B</strong>) impara a trasformare frasi inglesi in <strong>sequenze di glosse ASL</strong>.<br><strong>Idee chiave:</strong><ul><li><strong>Decoding vincolato</strong> — un <code>LogitsProcessor</code> basato su un <strong>Trie</strong> di token a doppia radice maschera ogni token che non è una glossa, così il modello può generare solo glosse valide (~15K vocaboli)</li><li>Reinforcement learning con <strong>GRPO</strong> e <strong>reward deterministiche basate su regole</strong> (ROUGE-L, BLEU-4, ordine delle glosse, verifier scaling ispirato a RECIPE, formato, ripetizioni) — nessun reward model neurale</li><li>Pipeline <strong>SFT → GRPO</strong> con LoRA / QLoRA a 4 bit, in ~11 GB di VRAM</li></ul><strong>Setup di ricerca:</strong> matrice di ablation a 15 celle (baseline, SFT, GRPO, ablation su reward/loss/decoding), quattro dataset (ASLG-PC12, RWTH-PHOENIX-Weather 2014T, WOS-46985, CoNLL-2003), pipeline su cluster SLURM con monitoraggio live, logging W&B e suite pytest.',
		githubUrl: 'https://github.com/GiuseppeBellamacina/neuro_symbolic_t2g',
		image: '/assets/projects/neuro-t2g.webp',
		isWip: true,
		aiCover: true
	},
	{
		title: 'ATLAS',
		importance: 2,
		description:
			'<strong>Agent Telegram Link &amp; Alert System</strong>: a bidirectional bridge between a <strong>Telegram</strong> bot and a local <strong>OpenCode</strong> coding agent, to drive and monitor agents from the phone.<br><strong>Features:</strong><ul><li><strong>Proxy</strong> — Telegram messages become agent prompts; replies are streamed back when the session goes idle (SSE <code>/event</code> stream)</li><li><strong>Human-in-the-loop</strong> — agent permission requests and multiple-choice questions become Telegram inline keyboards (allow once / always / deny, multi-question answers)</li><li><strong>Watchdog daemon</strong> — alerts on agent state changes and errors, with per-agent emoji</li><li><strong>Slash commands</strong> — self-registering plugins for status, activity, cost, logs, git report, commit, review, build/test, screenshots (Playwright)</li><li><strong>Task notifications</strong> — rich end-of-task reports with auto-detected git branch/commit and measured duration</li></ul>Pure Python with threading and <code>requests</code>, no async framework.',
		techTags: ['Python', 'Telegram', 'OpenCode', 'AI Agents', 'Playwright'],
		descriptionIt:
			"<strong>Agent Telegram Link &amp; Alert System</strong>: un bridge bidirezionale tra un bot <strong>Telegram</strong> e un agente di coding <strong>OpenCode</strong> locale, per guidare e monitorare gli agenti dal telefono.<br><strong>Funzionalità:</strong><ul><li><strong>Proxy</strong> — i messaggi Telegram diventano prompt per l'agente; le risposte tornano indietro quando la sessione va in idle (stream SSE <code>/event</code>)</li><li><strong>Human-in-the-loop</strong> — richieste di permesso e domande a scelta multipla dell'agente diventano tastiere inline Telegram (consenti una volta / sempre / nega, risposte multi-domanda)</li><li><strong>Daemon watchdog</strong> — avvisi sui cambi di stato e sugli errori degli agenti, con emoji per agente</li><li><strong>Comandi slash</strong> — plugin auto-registranti per stato, attività, costi, log, report git, commit, review, build/test, screenshot (Playwright)</li><li><strong>Notifiche di fine task</strong> — report dettagliati con branch/commit git rilevati automaticamente e durata misurata</li></ul>Python puro con threading e <code>requests</code>, senza framework asincroni.",
		githubUrl: 'https://github.com/GiuseppeBellamacina/atlas',
		image: '/assets/projects/atlas.webp',
		aiCover: true
	},
	{
		title: 'Render Multi-Service Manager',
		importance: 2,
		description:
			'A single, <strong>config-driven service manager</strong> that runs multiple scheduled services inside one <strong>Render free-tier</strong> instance (512 MB).<br><strong>How it works:</strong><ul><li>An external cron calls <code>/tick</code> every 5 minutes; the manager runs each service according to its schedule, with an overlap lock</li><li>Service scripts are <strong>fetched daily from GitHub</strong> (public or private repos, hash-compared); on change the container restarts cleanly with the new code</li><li>One <code>services.yaml</code> manifest describes everything — sources, env, setup, schedules, actions — kept secret via env, private repo or Render Secret File, with <code>${VAR}</code> placeholders</li><li>Each service keeps its original <strong>FastAPI</strong> sub-app mounted 1:1, plus uniform <code>/services/{name}/{action}</code> endpoints</li></ul>Dockerized (<code>python:3.12-slim</code> + <code>openssh-client</code> + uv) so services can use <code>ssh</code>/<code>scp</code> at runtime. A bundled <strong>terminal UI</strong> monitors services, ticks and fetches live.',
		techTags: ['Python', 'FastAPI', 'Docker', 'Render', 'Cron'],
		descriptionIt:
			'Un unico <strong>service manager guidato da configurazione</strong> che esegue più servizi pianificati dentro una sola istanza <strong>Render free tier</strong> (512 MB).<br><strong>Come funziona:</strong><ul><li>Un cron esterno chiama <code>/tick</code> ogni 5 minuti; il manager esegue ogni servizio secondo il suo schedule, con un lock anti-sovrapposizione</li><li>Gli script dei servizi vengono <strong>scaricati ogni giorno da GitHub</strong> (repo pubblici o privati, confronto tramite hash); se cambiano, il container si riavvia in modo pulito con il nuovo codice</li><li>Un solo manifest <code>services.yaml</code> descrive tutto — sorgenti, env, setup, schedule, azioni — tenuto segreto via env, repo privato o Render Secret File, con placeholder <code>${VAR}</code></li><li>Ogni servizio mantiene la sua sub-app <strong>FastAPI</strong> originale montata 1:1, più endpoint uniformi <code>/services/{name}/{action}</code></li></ul>Dockerizzato (<code>python:3.12-slim</code> + <code>openssh-client</code> + uv) così i servizi possono usare <code>ssh</code>/<code>scp</code> a runtime. Una <strong>interfaccia da terminale (TUI)</strong> inclusa monitora servizi, tick e fetch in tempo reale.',
		githubUrl: 'https://github.com/GiuseppeBellamacina/render-multi-service-manager',
		image: '/assets/projects/render-manager.webp'
	},
	{
		title: 'PDF2LaTeX',
		importance: 3,
		description:
			'Transforms N PDFs into a single, organic and complete <strong>LaTeX</strong> document through an agentic <strong>LangGraph</strong> pipeline with a modern, minimal React UI. Inspired by the Translatio workflow.<br><strong>Agentic pipeline (4 agents):</strong><ul><li><strong>Analyzer</strong> — analyzes each PDF (summary, topics, formulas, figures) in parallel</li><li><strong>Planner</strong> — merges all analyses with the user prompt into a global document structure</li><li><strong>Writer</strong> — writes the LaTeX of each section in parallel</li><li><strong>Reviewer</strong> — fixes compilation errors and inconsistencies, looping with <code>pdflatex</code></li></ul><strong>Stack:</strong> React + Vite + Tailwind frontend ↔ <strong>FastAPI</strong> backend over WebSocket/REST, PyMuPDF extraction, SQLite. Multi-provider (OpenAI, Anthropic, Ollama, custom, fake) with Fernet-encrypted API keys. Docker image bundles TeX Live for <code>pdflatex</code> compilation.',
		techTags: ['LangGraph', 'FastAPI', 'React', 'LaTeX', 'LLM', 'OCR'],
		descriptionIt:
			"Trasforma N PDF in un unico documento <strong>LaTeX</strong> organico e completo tramite una pipeline agentica <strong>LangGraph</strong> con una UI React moderna e minimale. Ispirato al workflow di Translatio.<br><strong>Pipeline agentica (4 agenti):</strong><ul><li><strong>Analyzer</strong> — analizza ogni PDF (riassunto, argomenti, formule, figure) in parallelo</li><li><strong>Planner</strong> — unisce tutte le analisi con il prompt utente in una struttura globale del documento</li><li><strong>Writer</strong> — scrive il LaTeX di ogni sezione in parallelo</li><li><strong>Reviewer</strong> — corregge errori di compilazione e incoerenze, in loop con <code>pdflatex</code></li></ul><strong>Stack:</strong> frontend React + Vite + Tailwind ↔ backend <strong>FastAPI</strong> via WebSocket/REST, estrazione PyMuPDF, SQLite. Multi-provider (OpenAI, Anthropic, Ollama, custom, fake) con chiavi API cifrate con Fernet. L'immagine Docker include TeX Live per la compilazione <code>pdflatex</code>.",
		githubUrl: 'https://github.com/GiuseppeBellamacina/PDF2Latex',
		image: '/assets/projects/pdf2latex.webp'
	},
	{
		title: 'GRPO Strict Generation',
		importance: 2,
		description:
			'Reinforcement Learning project for the RL university module.<br>Applies <strong>Group Relative Policy Optimization (GRPO)</strong> to fine-tune a small open-weight LLM (~0.5B–1.5B params) so that it generates <strong>syntactically valid JSON and Python code</strong>.<br><strong>Key design choices:</strong><ul><li>Programmatic reward functions via <code>json.loads</code> and <code>ast.parse</code> — strict binary signal, no neural reward model</li><li><strong>LoRA / PEFT</strong> for memory-efficient training</li><li><strong>Unsloth</strong> for fast fine-tuning, <strong>vLLM</strong> for high-throughput inference</li><li>Evaluation on <strong>Pass@k</strong> metrics comparing pre- and post-training syntactic adherence</li></ul>Synthetic dataset generated programmatically. Full architecture and results in the formal report.',
		techTags: ['GRPO', 'TRL', 'Unsloth', 'vLLM', 'LoRA'],
		descriptionIt:
			"Progetto di Reinforcement Learning per il modulo universitario di RL.<br>Applica <strong>Group Relative Policy Optimization (GRPO)</strong> per il fine-tuning di un piccolo LLM open-weight (~0.5B–1.5B parametri) affinché generi <strong>JSON e codice Python sintatticamente validi</strong>.<br><strong>Scelte progettuali chiave:</strong><ul><li>Funzioni di reward programmatiche tramite <code>json.loads</code> e <code>ast.parse</code> — segnale binario rigoroso, nessun modello di reward neurale</li><li><strong>LoRA / PEFT</strong> per addestramento efficiente in memoria</li><li><strong>Unsloth</strong> per fine-tuning veloce, <strong>vLLM</strong> per inferenza ad alto throughput</li><li>Valutazione su metriche <strong>Pass@k</strong> che confrontano l'aderenza sintattica pre e post addestramento</li></ul>Dataset sintetico generato programmaticamente. Architettura completa e risultati nel report formale.",
		githubUrl: 'https://github.com/GiuseppeBellamacina/GRPO-strict-generation',
		image: '/assets/projects/grpo.webp',
		aiCover: true
	},
	{
		title: 'CVRP Solver',
		description:
			"High-performance interactive solver for the <strong>Capacitated Vehicle Routing Problem (CVRP)</strong> using a <strong>Hybrid Genetic Algorithm (HGA)</strong> that achieves state-of-the-art results on CVRPLIB benchmarks.<br><strong>Core algorithm:</strong><ul><li>Evolutionary optimization enhanced by <strong>local search operators</strong> — 4-opt, Or-opt, Relocate, and Exchange — with Granular Local Search (GLS)</li><li><strong>Prins' Split Algorithm</strong> for optimal chromosome-to-routes decoding under strict capacity constraints</li><li><strong>Numba JIT compilation</strong> for extreme performance — up to <strong>6,900+ evaluations/sec per core</strong></li></ul><strong>Full-stack dashboard:</strong> React + TypeScript frontend with HTML5 Canvas for real-time route visualization, convergence charts, and statistical progress. FastAPI + WebSocket backend.<br><strong>Automated tuning:</strong> integrated <strong>Optuna</strong> hyperparameter optimization for finding best configuration parameters.<br><strong>HPC-ready:</strong> SLURM and Apptainer scripts for large-scale cluster experiments.",
		techTags: ['Python', 'Numba', 'Genetic Algorithm', 'Optimization', 'FastAPI', 'React'],
		descriptionIt:
			"Risolutore interattivo ad alte prestazioni per il <strong>Problema di Instradamento di Veicoli con Capacità (CVRP)</strong> basato su un <strong>Algoritmo Genetico Ibrido (HGA)</strong> che raggiunge risultati allo stato dell'arte sui benchmark CVRPLIB.<br><strong>Algoritmo principale:</strong><ul><li>Ottimizzazione evolutiva potenziata da <strong>operatori di ricerca locale</strong> — 4-opt, Or-opt, Relocate ed Exchange — con Granular Local Search (GLS)</li><li><strong>Split Algorithm di Prins</strong> per il decoding ottimale cromosoma-percorsi nel rispetto dei vincoli di capacità</li><li><strong>Compilazione JIT con Numba</strong> per performance estreme — fino a <strong>6.900+ valutazioni/sec per core</strong></li></ul><strong>Dashboard full-stack:</strong> frontend React + TypeScript con Canvas HTML5 per visualizzazione in tempo reale dei percorsi, grafici di convergenza e statistiche di avanzamento. Backend FastAPI + WebSocket.<br><strong>Tuning automatico:</strong> ottimizzazione degli iperparametri integrata con <strong>Optuna</strong> per trovare la configurazione migliore.<br><strong>Pronto per HPC:</strong> script SLURM e Apptainer per esperimenti su larga scala su cluster.",
		githubUrl: 'https://github.com/GiuseppeBellamacina/capacitated-vehicle-routing-problem',
		image: '/assets/projects/cvrp.webp'
	},
	{
		title: 'TunneLLM',
		description:
			'Communication via SSH tunnel with a locally hosted LLM, enabling private and secure message exchange.<br><strong>Architecture:</strong><ul><li><strong>Remote GPU server</strong> — runs vLLM serving Qwen2.5-14B-Instruct-AWQ (~9GB 4-bit quantized)</li><li><strong>SSH tunnel</strong> — sshtunnel/paramiko bridge between local and remote</li><li><strong>FastAPI proxy</strong> — local OpenAI-compatible API endpoint</li></ul>Exposes the model as a standard <strong>OpenAI API</strong> for VS Code extensions (Continue, Copilot). Supports streaming chat completions, health checks, and fully configurable SSH/model parameters.',
		techTags: ['Python', 'FastAPI', 'vLLM', 'SSH'],
		descriptionIt:
			'Comunicazione tramite tunnel SSH con un LLM hostato localmente, permettendo scambio di messaggi privato e sicuro.<br><strong>Architettura:</strong><ul><li><strong>Server GPU remoto</strong> — esegue vLLM servendo Qwen2.5-14B-Instruct-AWQ (~9GB 4-bit quantizzato)</li><li><strong>Tunnel SSH</strong> — bridge sshtunnel/paramiko tra locale e remoto</li><li><strong>Proxy FastAPI</strong> — endpoint API compatibile OpenAI in locale</li></ul>Espone il modello come <strong>API OpenAI</strong> standard per estensioni VS Code (Continue, Copilot). Supporta streaming delle chat completions, health check e parametri SSH/modello completamente configurabili.',
		githubUrl: 'https://github.com/GiuseppeBellamacina/TunneLLM',
		image: '/assets/projects/tunnellm.webp'
	},
	{
		title: 'Translatio',
		importance: 3,
		description:
			'Translates whole books, <strong>EPUB and PDF</strong>, with LLMs while keeping the original format and layout: only the language changes.<br><strong>Agentic pipeline on LangGraph</strong> — each chunk runs through a <code>StateGraph</code>:<ul><li><strong>Context</strong> — picks the glossary terms and characters the passage (and the text right before it) mentions</li><li><strong>Translate</strong> — translates and, in the same call, reports new terms and facts about characters and places</li><li><strong>Review</strong> — flags only major issues (meaning, omissions, glossary, gender) and triggers a retranslation</li><li><strong>Learn / Finalize</strong> — merges terms without near-duplicates, enforces the glossary and checkpoints the chunk</li></ul><strong>Consistency:</strong> a per-book glossary and a <strong>compendium</strong> of characters with gender, aliases and notes, so Italian agreements stay right from the first page to the last; both carry over across a series.<br><strong>Features:</strong> same format in and out (PDF re-typeset in place with subset fonts) · queues of books on the server · resumable per-chunk checkpoints · live progress, ETA and cost · per-model cost estimate · OpenAI, Anthropic, OpenRouter, Ollama or any OpenAI-compatible endpoint.<br><strong>Stack:</strong> React 19 + Vite + Tailwind ↔ <strong>FastAPI</strong> + LangChain/LangGraph + SQLAlchemy (SQLite), WebSocket, Docker.',
		techTags: ['LangGraph', 'FastAPI', 'React', 'LLM', 'EPUB', 'PDF'],
		descriptionIt:
			"Traduce interi libri, <strong>EPUB e PDF</strong>, con LLM mantenendo formato e impaginazione originali: cambia solo la lingua.<br><strong>Pipeline agentica su LangGraph</strong> — ogni blocco di testo attraversa uno <code>StateGraph</code>:<ul><li><strong>Context</strong> — sceglie i termini del glossario e i personaggi citati nel passaggio (e nel testo appena prima)</li><li><strong>Translate</strong> — traduce e, nella stessa chiamata, segnala nuovi termini e fatti su personaggi e luoghi</li><li><strong>Review</strong> — segnala solo i problemi gravi (significato, omissioni, glossario, genere) e fa ritradurre il blocco</li><li><strong>Learn / Finalize</strong> — unisce i termini scartando i quasi-duplicati, applica il glossario e salva il checkpoint</li></ul><strong>Coerenza:</strong> un glossario per libro e un <strong>compendio</strong> dei personaggi con genere, alias e note, così le concordanze in italiano restano giuste dalla prima all'ultima pagina; entrambi passano da un libro all'altro di una serie.<br><strong>Funzionalità:</strong> stesso formato in ingresso e in uscita (PDF ricomposto al suo posto con font ridotti) · code di libri sul server · ripresa da checkpoint per blocco · progresso, ETA e costo in tempo reale · stima dei costi per modello · OpenAI, Anthropic, OpenRouter, Ollama o qualsiasi endpoint compatibile OpenAI.<br><strong>Stack:</strong> React 19 + Vite + Tailwind ↔ <strong>FastAPI</strong> + LangChain/LangGraph + SQLAlchemy (SQLite), WebSocket, Docker.",
		githubUrl: 'https://github.com/GiuseppeBellamacina/Translatio',
		image: '/assets/projects/translatio.webp'
	},
	{
		title: 'Guardian',
		importance: 3,
		description:
			"🏆 Won <strong>NeoData Hackatania 2.0</strong> — Catania, November 2024.<br>Multimodal AI chatbot for Law Enforcement: processes text queries and <strong>license-plate images</strong> to retrieve sensitive real-time data.<br><strong>Key capabilities:</strong><ul><li>Instant access to criminal records and conviction history</li><li>Vehicle data from plate images via LLM vision</li><li>Graph-based navigation with <strong>GraphRAG</strong> on Neo4j (schools, employers, associates)</li><li>Pseudo <strong>risk coefficient</strong> computed from personal and associates' crime severity</li></ul>Agentic tool orchestration via <strong>LangChain + LangGraph</strong>. Developed with Salvatore Iurato.",
		techTags: ['Neo4j', 'LangGraph', 'LLM'],
		descriptionIt:
			"🏆 Vincitore della <strong>NeoData Hackatania 2.0</strong> — Catania, Novembre 2024.<br>Chatbot AI multimodale per le Forze dell'Ordine: elabora query testuali e <strong>immagini di targhe</strong> per recuperare dati sensibili in tempo reale.<br><strong>Funzionalità chiave:</strong><ul><li>Accesso istantaneo a casellari giudiziali e precedenti penali</li><li>Dati del veicolo da immagini di targhe tramite LLM vision</li><li>Navigazione basata su grafi con <strong>GraphRAG</strong> su Neo4j (scuole, datori di lavoro, associati)</li><li>Pseudo <strong>coefficiente di rischio</strong> calcolato dalla gravità dei reati personali e degli associati</li></ul>Orchestrazione agentica degli strumenti tramite <strong>LangChain + LangGraph</strong>. Sviluppato con Salvatore Iurato.",
		githubUrl: 'https://github.com/GiuseppeBellamacina/Guardian',
		isHackathonWinner: true,
		externalLink: {
			url: 'https://devpost.com/software/guardian-p2g0df',
			type: 'hackathon',
			icon: 'fas fa-trophy'
		},
		image: '/assets/projects/guardian.webp',
		aiCover: true
	},
	{
		title: 'The Legend of Turi',
		importance: 3,
		description:
			'A <strong>top-down action-adventure</strong> game inspired by The Legend of Zelda — with a distinctly Sicilian soul, built entirely in <strong>Unity</strong> (C#).<br><strong>Features:</strong><ul><li>Hand-crafted tile maps and multi-room exploration</li><li>Enemy AI with patrol and chase behaviours</li><li>Combat system with weapons, hitboxes and health management</li><li>Dialogue system and interactive NPCs</li><li>Original story following the hero Turi across the Sicilian countryside</li></ul>Packaged as a standalone Windows executable — downloadable directly from the GitHub release.',
		techTags: ['C#', 'Unity'],
		descriptionIt:
			"Un gioco <strong>top-down action-adventure</strong> ispirato a The Legend of Zelda — con un'anima distintamente siciliana, costruito interamente in <strong>Unity</strong> (C#).<br><strong>Caratteristiche:</strong><ul><li>Tile map disegnate a mano ed esplorazione multi-stanza</li><li>AI nemica con comportamenti di pattuglia e inseguimento</li><li>Sistema di combattimento con armi, hitbox e gestione della salute</li><li>Sistema di dialogo e NPC interattivi</li><li>Storia originale che segue l'eroe Turi attraverso la campagna siciliana</li></ul>Distribuito come eseguibile standalone per Windows — scaricabile direttamente dalla release GitHub.",
		githubUrl: 'https://github.com/GiuseppeBellamacina/The-Legend-of-Turi',
		externalLink: {
			url: 'https://github.com/GiuseppeBellamacina/The-Legend-of-Turi/releases/download/game/Turi.zip',
			type: 'download',
			icon: 'fas fa-download'
		},
		image: '/assets/projects/turi.webp'
	},
	{
		title: 'Warehouse Swarm Intelligence System',
		importance: 3,
		description:
			'Designing a multi-agent system for optimizing warehouse operations.<br>Real-time swarm simulation — Multi-Agent Systems course project.<br><strong>Three specialised agent roles:</strong><ul><li>🟢 <strong>Scout</strong> — explores the map, reports object locations to coordinators</li><li>🔵 <strong>Coordinator</strong> — assigns retrieval tasks, manages agent recharging</li><li>🟡 <strong>Retriever</strong> — navigates to objects, carries them to the deposit zone</li></ul><strong>Core algorithms:</strong> A* with dynamic replanning · frontier-based &amp; random-walk exploration · priority collision avoidance · ClearWayMessage negotiation protocol · FIFO task queue with multi-carry optimisation.<br>Stack: <strong>Python / FastAPI</strong> + Socket.IO → <strong>React / TypeScript</strong> with HTML5 Canvas, resizable panels and a built-in map editor.',
		techTags: ['Python', 'Swarm Intelligence', 'Multi-Agent', 'Optimization'],
		descriptionIt:
			"Progettazione di un sistema multi-agente per l'ottimizzazione delle operazioni di magazzino.<br>Simulazione swarm in tempo reale — progetto del corso di Sistemi Multi-Agente.<br><strong>Tre ruoli agente specializzati:</strong><ul><li>🟢 <strong>Scout</strong> — esplora la mappa, segnala la posizione degli oggetti ai coordinatori</li><li>🔵 <strong>Coordinator</strong> — assegna compiti di recupero, gestisce la ricarica degli agenti</li><li>🟡 <strong>Retriever</strong> — naviga verso gli oggetti, li trasporta nella zona di deposito</li></ul><strong>Algoritmi principali:</strong> A* con riplanning dinamico · esplorazione basata su frontiera e random-walk · collision avoidance prioritario · protocollo di negoziazione ClearWayMessage · coda FIFO con ottimizzazione multi-carry.<br>Stack: <strong>Python / FastAPI</strong> + Socket.IO → <strong>React / TypeScript</strong> con Canvas HTML5, pannelli ridimensionabili e map editor integrato.",
		githubUrl: 'https://github.com/GiuseppeBellamacina/Warehouse-Swarm-Intelligence-System',
		image: '/assets/projects/warehouse-swarm.webp'
	},
	{
		title: 'Image Enhancement',
		description:
			'Systematic comparison of CNN image restoration architectures on the <strong>DIV2K dataset</strong> (800 train / 100 val at 2K resolution).<br><strong>Architectures implemented:</strong><ul><li><strong>UNet</strong> — encoder-decoder with skip connections (~7.8M params)</li><li><strong>Residual UNet</strong> — predicts noise residual for faster convergence</li><li><strong>Attention UNet</strong> — selective focus via attention gates (~13.7M params)</li><li><strong>DnCNN</strong> — feed-forward CNN with batch norm for blind denoising</li><li><strong>Denoising Autoencoder</strong> — bottleneck encoder-decoder trained to reconstruct clean images</li><li><strong>Pix2Pix GAN</strong> — conditional adversarial network for image-to-image translation</li></ul><strong>Degradations:</strong> Gaussian noise (σ=100), quantization dithering (2–8 bit), salt &amp; pepper.<br>Training: AMP mixed precision · L1+SSIM+VGG16 perceptual loss · cosine warmup scheduler · early stopping · sliding-window full-resolution inference.<br>Metrics: <strong>PSNR</strong> and <strong>SSIM</strong>. 4-person team project.',
		techTags: ['PyTorch', 'UNet', 'GAN', 'Computer Vision'],
		descriptionIt:
			'Confronto sistematico di architetture CNN per il restauro di immagini sul dataset <strong>DIV2K</strong> (800 train / 100 val a risoluzione 2K).<br><strong>Architetture implementate:</strong><ul><li><strong>UNet</strong> — encoder-decoder con skip connections (~7.8M parametri)</li><li><strong>Residual UNet</strong> — predice il residuo di rumore per convergenza più rapida</li><li><strong>Attention UNet</strong> — attenzione selettiva tramite attention gates (~13.7M parametri)</li><li><strong>DnCNN</strong> — CNN feed-forward con batch norm per denoising cieco</li><li><strong>Denoising Autoencoder</strong> — encoder-decoder a collo di bottiglia addestrato per ricostruire immagini pulite</li><li><strong>Pix2Pix GAN</strong> — rete avversaria condizionale per traduzione immagine-immagine</li></ul><strong>Degradazioni:</strong> Rumore Gaussiano (σ=100), dithering di quantizzazione (2–8 bit), salt &amp; pepper.<br>Training: mixed precision AMP · loss L1+SSIM+VGG16 percettiva · cosine warmup scheduler · early stopping · inferenza full-resolution a finestra scorrevole.<br>Metriche: <strong>PSNR</strong> e <strong>SSIM</strong>. Progetto di gruppo di 4 persone.',
		githubUrl: 'https://github.com/GiuseppeBellamacina/Image-Enhancement',
		image: '/assets/projects/imageEnhancement.webp',
		aiCover: true
	},
	{
		title: 'Q-uper Mario',
		description:
			'Reinforcement Learning project applying Q-learning to a custom Super Mario Bros environment built with OpenAI Gym.<br><strong>Environment:</strong> 2D grid-based Mario world with obstacles, enemies and power-ups; state represented as a feature vector of nearby tiles and entities.<br><strong>Reward structure:</strong> +100 for level completion, +10 for collecting coins, -50 for taking damage, -1 per time step to encourage efficiency.<br><strong>Results:</strong> Trained agent learns to navigate levels, avoid enemies and collect rewards — achieving consistent level completion after ~10K episodes.<br>Code modularly structured for easy experimentation with different RL algorithms and hyperparameters.',
		techTags: ['RL', 'NES', 'Super Mario'],
		descriptionIt:
			"Progetto di Reinforcement Learning che applica Q-learning a un ambiente custom di Super Mario Bros costruito con OpenAI Gym.<br><strong>Ambiente:</strong> mondo di Mario 2D a griglia con ostacoli, nemici e power-up; stato rappresentato come vettore di caratteristiche di tile ed entità vicine.<br><strong>Struttura di reward:</strong> +100 per completamento livello, +10 per raccolta monete, -50 per danno subito, -1 per step temporale per incentivare l'efficienza.<br><strong>Risultati:</strong> l'agente addestrato impara a navigare nei livelli, evitare nemici e raccogliere ricompense — raggiungendo un completamento costante del livello dopo ~10K episodi.<br>Codice strutturato modularmente per facilitare esperimenti con diversi algoritmi RL e iperparametri.",
		githubUrl: 'https://github.com/GiuseppeBellamacina/Q-uper_Mario',
		image: '/assets/projects/q-uper-mario.webp',
		aiCover: true
	},
	{
		title: 'Videogame Semantic Search',
		description:
			'Semantic web app that builds and queries an <strong>OWL 2 ontology</strong> on video games (2015-today) via an NL-to-SPARQL pipeline powered by <strong>GPT-4.1 mini</strong>.<br><strong>Architecture:</strong><ul><li><strong>Frontend (React + Tailwind + react-force-graph-2d)</strong> — interactive knowledge graph, search bar, node detail panels</li><li><strong>Backend (FastAPI)</strong> — SPARQL agent with auto-retry (max 3 attempts), OntologyService with rdflib, graph builder</li><li><strong>Ontology (OWL 2)</strong> — classes: VideoGame, Developer, Publisher, Genre, Platform, Character, Franchise, Award; data from Wikidata</li></ul><strong>SPARQL agent:</strong> converts natural language → SPARQL, validates syntax, retries on error, shows generated query.<br><strong>Knowledge graph:</strong> physics-based 2D force graph, colored nodes by type, click → detail panel, hover → highlights connections.',
		techTags: ['OWL 2', 'SPARQL', 'FastAPI', 'React', 'LLM'],
		descriptionIt:
			"App di semantic web che costruisce e interroga un'<strong>ontologia OWL 2</strong> sui videogiochi (dal 2015 ad oggi) tramite una pipeline NL-to-SPARQL alimentata da <strong>GPT-4.1 mini</strong>.<br><strong>Architettura:</strong><ul><li><strong>Frontend (React + Tailwind + react-force-graph-2d)</strong> — grafo di conoscenza interattivo, search bar, pannelli di dettaglio dei nodi</li><li><strong>Backend (FastAPI)</strong> — agente SPARQL con retry automatico (max 3 tentativi), OntologyService con rdflib, graph builder</li><li><strong>Ontologia (OWL 2)</strong> — classi: VideoGame, Developer, Publisher, Genre, Platform, Character, Franchise, Award; dati da Wikidata</li></ul><strong>Agente SPARQL:</strong> converte linguaggio naturale → SPARQL, valida la sintassi, effettua retry su errore, mostra la query generata.<br><strong>Grafo di conoscenza:</strong> force graph 2D physics-based, nodi colorati per tipo, click → pannello dettaglio, hover → evidenzia connessioni.",
		githubUrl: 'https://github.com/GiuseppeBellamacina/Videogame-Semantic-Search',
		image: '/assets/projects/videogame-semantic.webp'
	},
	{
		title: 'Neural Sudoku',
		description:
			'End-to-end neural approach to Sudoku solving in two phases.<br><strong>Phase 1 — Data generation:</strong> a classic <strong>backtracking solver</strong> based on constraint propagation generates large labeled puzzle datasets (given → solution pairs).<br><strong>Phase 2 — Neural solver:</strong> a <strong>PyTorch network</strong> is trained purely on examples to predict the complete 9×9 solution from a partial grid, learning Sudoku rules implicitly.<br>Ongoing work: architecture refinement, NumPy-based grid manipulation, and a systematic evaluation framework measuring digit-level and full-puzzle accuracy.',
		techTags: ['PyTorch', 'Deep Learning', 'Sudoku'],
		descriptionIt:
			"Approccio neurale end-to-end alla risoluzione del Sudoku in due fasi.<br><strong>Fase 1 — Generazione dati:</strong> un classico <strong>risolutore backtracking</strong> basato sulla propagazione di vincoli genera grandi dataset etichettati di puzzle (dati → soluzioni).<br><strong>Fase 2 — Risolutore neurale:</strong> una <strong>rete PyTorch</strong> viene addestrata esclusivamente su esempi per predire la soluzione completa 9×9 da una griglia parziale, apprendendo implicitamente le regole del Sudoku.<br>Lavoro in corso: raffinamento dell'architettura, manipolazione della griglia basata su NumPy e framework di valutazione sistematica che misura accuratezza a livello di cifra e di puzzle completo.",
		githubUrl: 'https://github.com/GiuseppeBellamacina/Neural-Sudoku',
		image: '/assets/projects/sudoku.webp',
		aiCover: true
	},
	{
		title: 'Little Language Model',
		description:
			'From-scratch <strong>GPT-style Transformer</strong> implemented in PyTorch and trained on <strong>Dante Alighieri\'s Divina Commedia</strong> — the resulting model is called <strong>DanteGPT</strong>.<br><strong>Architecture:</strong> 6 layers · 8 attention heads · 512 embedding dim · character-level tokeniser · positional encoding · layer normalisation.<br><strong>Training:</strong> AdamW optimiser · temperature-controlled sampling · 10% corpus held out for validation.<br>Given an opening verse — e.g. <em>"Nel mezzo del cammin di nostra vita"</em> — the model continuously generates Italian text mimicking Dante\'s terza rima style.<br>Implementation follows <em>"Attention is All You Need"</em> (Vaswani et al., 2017).',
		techTags: ['PyTorch', 'Transformers', 'LLM'],
		descriptionIt:
			'<strong>Transformer in stile GPT</strong> implementato da zero in PyTorch e addestrato sulla <strong>Divina Commedia di Dante Alighieri</strong> — il modello risultante si chiama <strong>DanteGPT</strong>.<br><strong>Architettura:</strong> 6 layer · 8 attention head · 512 embedding dim · tokenizzatore a livello di carattere · positional encoding · layer normalisation.<br><strong>Training:</strong> ottimizzatore AdamW · sampling controllato dalla temperatura · 10% del corpus per validazione.<br>Dato un verso iniziale — es. <em>"Nel mezzo del cammin di nostra vita"</em> — il modello genera continuamente testo italiano che imita lo stile della terza rima dantesca.<br>Implementazione basata su <em>"Attention is All You Need"</em> (Vaswani et al., 2017).',
		githubUrl: 'https://github.com/GiuseppeBellamacina/Little_Language_Model',
		image: '/assets/projects/dante.webp',
		aiCover: true
	},
	{
		title: 'OmniBot V2',
		description:
			'Evolution of OmniBot — rebuilt around a <strong>LangGraph graph-based RAG</strong> architecture called <strong>GraphOfThoughts</strong>.<br><strong>What changed vs V1:</strong><ul><li>Knowledge graph built and navigated at query time for richer contextual retrieval</li><li><strong>Text-to-Speech</strong> output: the bot now vocalises its answers in real time</li><li><strong>Multi-process pipeline</strong>: LLM text generation and TTS audio rendering run concurrently for lower latency</li><li>Fully customisable: retrieval strategy, response style and TTS voice all configurable</li></ul>Bring your own data (no dataset included). Built in collaboration with Drake9098.',
		techTags: ['RAG', 'LangChain', 'LangGraph'],
		descriptionIt:
			"Evoluzione di OmniBot — ricostruito attorno a un'architettura <strong>LangGraph RAG basata su grafi</strong> chiamata <strong>GraphOfThoughts</strong>.<br><strong>Cosa è cambiato vs V1:</strong><ul><li>Knowledge graph costruito e navigato al momento della query per un recupero contestuale più ricco</li><li>Output <strong>Text-to-Speech</strong>: il bot ora vocalizza le sue risposte in tempo reale</li><li><strong>Pipeline multi-processo</strong>: generazione di testo LLM e rendering audio TTS eseguiti in parallelo per minore latenza</li><li>Completamente personalizzabile: strategia di retrieval, stile di risposta e voce TTS tutti configurabili</li></ul>Porta i tuoi dati (nessun dataset incluso). Costruito in collaborazione con Drake9098.",
		githubUrl: 'https://github.com/GiuseppeBellamacina/OmniBot-V2',
		image: '/assets/projects/omnibot.webp',
		aiCover: true
	},
	{
		title: 'Kagi ML Dev Challenge',
		description:
			'Entry for the <strong>Kagi ML Dev Challenge</strong>: build an API that re-ranks Hacker News articles by user interest and expands search queries with ML.<br><strong>Technical journey (9 phases):</strong><ul><li>FAISS on 1,200 stories → poor quality</li><li>Scaled to a <strong>4M-post HuggingFace dataset</strong>, filtered to 300K HTTPS stories</li><li>CPU FAISS (2s) → GPU FAISS (1s, lower quality) → <strong>Weaviate Cloud</strong> (0.2–0.7s)</li><li><strong>GPT-4o-mini</strong> query expansion with FewShot LangChain prompts: bio → multiple subqueries</li><li>Custom <strong>HuggingFace Inference API</strong> embedder to fit Render 512MB RAM limit</li><li>Streaming both LLM tokens and DB results to cut perceived latency</li></ul>Deployed: Streamlit Cloud · Render API.',
		techTags: ['LangChain', 'Weaviate', 'HuggingFace'],
		descriptionIt:
			"Progetto per la <strong>Kagi ML Dev Challenge</strong>: costruire un'API che ri-ordina gli articoli di Hacker News per interesse dell'utente ed espande le query di ricerca con il ML.<br><strong>Percorso tecnico (9 fasi):</strong><ul><li>FAISS su 1.200 storie → scarsa qualità</li><li>Scalato a un <strong>dataset HuggingFace di 4M di post</strong>, filtrato a 300K storie HTTPS</li><li>CPU FAISS (2s) → GPU FAISS (1s, qualità inferiore) → <strong>Weaviate Cloud</strong> (0.2–0.7s)</li><li><strong>GPT-4o-mini</strong> per espansione query con prompt FewShot LangChain: bio → multiple subquery</li><li><strong>HuggingFace Inference API</strong> personalizzata per stare nel limite di 512MB RAM di Render</li><li>Streaming sia dei token LLM che dei risultati DB per ridurre la latenza percepita</li></ul>Deploy: Streamlit Cloud · Render API.",
		githubUrl: 'https://github.com/GiuseppeBellamacina/Kagi-ML-dev-challenge',
		externalLink: {
			url: 'https://www.youtube.com/watch?v=ubm9zkNf8jM',
			type: 'youtube',
			icon: 'fab fa-youtube'
		},
		image: '/assets/projects/kagi.webp',
		aiCover: true
	},
	{
		title: 'VulnerabilityBot',
		description:
			'Local client/server system for AI-assisted <strong>cybersecurity Q&amp;A</strong> — built with Drake9098.<br><strong>Three-layer architecture:</strong><ul><li>🖥️ <strong>Streamlit frontend</strong> — submit queries via text input or file upload; browse answers in the DB view</li><li>⚙️ <strong>Quart + Uvicorn async backend</strong> — receives queries, fans them out to the AI, persists results in SQLite</li><li>🤖 <strong>LangChain LLM agent</strong> — searches the vulnerability database and formats structured answers</li></ul>The number of concurrent AI queries is configurable via <code>config.yaml</code> (default: 3).<br>Useful for rapidly triaging CVE datasets and exploring vulnerability landscapes.',
		techTags: ['Cybersecurity', 'LLM'],
		descriptionIt:
			"Sistema client/server locale per <strong>Q&amp;A di cybersecurity assistito da AI</strong> — costruito con Drake9098.<br><strong>Architettura a tre livelli:</strong><ul><li>🖥️ <strong>Frontend Streamlit</strong> — sottomissione query tramite input testuale o upload file; navigazione delle risposte nella vista DB</li><li>⚙️ <strong>Backend asincrono Quart + Uvicorn</strong> — riceve le query, le distribuisce all'AI, salva i risultati in SQLite</li><li>🤖 <strong>Agente LLM LangChain</strong> — cerca nel database delle vulnerabilità e formatta risposte strutturate</li></ul>Il numero di query AI concorrenti è configurabile tramite <code>config.yaml</code> (default: 3).<br>Utile per il triage rapido di dataset CVE e l'esplorazione di panorami di vulnerabilità.",
		githubUrl: 'https://github.com/GiuseppeBellamacina/VulnerabilityBot',
		image: '/assets/projects/vulnerability.webp',
		aiCover: true
	},
	{
		title: 'Celebrity ResNet18',
		description:
			'<strong>Data Mining</strong> university project: celebrity face recognition via deep transfer learning.<br><strong>Pipeline:</strong><ul><li>Dataset: curated labeled celebrity face images, stratified train/val/test split</li><li>Model: <strong>ResNet18</strong> pretrained on ImageNet — classifier head replaced and fine-tuned</li><li>Augmentation: random crop, horizontal flip, colour jitter, normalisation</li><li>Training: <strong>SGD with momentum</strong>, step LR decay, cross-entropy loss</li></ul>Demonstrates how transfer learning dramatically reduces data requirements for visual classification — strong top-1 accuracy with a compact dataset.',
		techTags: ['PyTorch', 'ResNet', 'Face Recognition'],
		descriptionIt:
			'Progetto universitario di <strong>Data Mining</strong>: riconoscimento facciale di celebrità tramite deep transfer learning.<br><strong>Pipeline:</strong><ul><li>Dataset: immagini etichetatte di volti di celebrità, split stratificato train/val/test</li><li>Modello: <strong>ResNet18</strong> pre-addestrato su ImageNet — testa del classificatore sostituita e sottoposta a fine-tuning</li><li>Augmentation: crop casuale, flip orizzontale, colour jitter, normalizzazione</li><li>Training: <strong>SGD con momentum</strong>, step LR decay, cross-entropy loss</li></ul>Dimostra come il transfer learning riduca drasticamente i requisiti di dati per la classificazione visiva — elevata accuratezza top-1 con un dataset compatto.',
		githubUrl: 'https://github.com/GiuseppeBellamacina/Celebrity-ResNet18',
		image: '/assets/projects/celebrity.webp',
		aiCover: true
	},
	{
		title: 'Sales Store Forecasting',
		description:
			'Kaggle competition: <strong>Store Sales — Time Series Forecasting</strong>.<br>Goal: predict daily sales for <strong>54 stores × 33 product families</strong> in Ecuador using 4+ years of historical transaction data from Corporación Favorita.<br><strong>Approach:</strong><ul><li>EDA: seasonal decomposition, holiday &amp; oil-price impact analysis</li><li>Feature engineering: lag features, rolling averages, cyclical date encodings</li><li>Models: ensemble of classical ML regressors</li><li>Evaluation metric: <strong>RMSLE</strong> (Root Mean Squared Log Error)</li></ul>',
		techTags: ['Python', 'Machine Learning'],
		descriptionIt:
			"Competizione Kaggle: <strong>Store Sales — Time Series Forecasting</strong>.<br>Obiettivo: predire le vendite giornaliere per <strong>54 negozi × 33 famiglie di prodotti</strong> in Ecuador usando 4+ anni di dati storici di transazioni di Corporación Favorita.<br><strong>Approccio:</strong><ul><li>EDA: decomposizione stagionale, analisi dell'impatto di festività e prezzo del petrolio</li><li>Feature engineering: lag features, medie mobili, encoding ciclici delle date</li><li>Modelli: ensemble di regressori ML classici</li><li>Metrica di valutazione: <strong>RMSLE</strong> (Root Mean Squared Log Error)</li></ul>",
		githubUrl: 'https://github.com/GiuseppeBellamacina/Sales-Store-Time-Series-Forecasting',
		image: '/assets/projects/sales.webp',
		aiCover: true
	},
	{
		title: 'Steganography WebApp',
		description:
			'Full-stack web app to hide and recover data (text, images, binary files) inside carrier images — backed by a formal <strong>LaTeX scientific report</strong>.<br><strong>Three algorithms:</strong><ul><li><strong>LSB</strong> — least significant bit modification; up to 3 bpp; PSNR &gt;50 dB; fast but fragile to JPEG compression</li><li><strong>DWT</strong> — wavelet frequency-domain embedding; JPEG-robust; PSNR 35–45 dB</li><li><strong>PVD</strong> — pixel-value differencing; adaptive capacity; PSNR 45–55 dB; SSIM &gt;0.95</li></ul>Features: intelligent <strong>parameter auto-backup</strong> for recovery, RGB/RGBA/Grayscale auto-conversion, live <strong>PSNR &amp; SSIM</strong> quality feedback, and a clean modular architecture with CI (Black, isort, ruff).',
		techTags: ['Steganography', 'Streamlit'],
		descriptionIt:
			"Web app full-stack per nascondere e recuperare dati (testo, immagini, file binari) all'interno di immagini portanti — con un <strong>report scientifico formale in LaTeX</strong>.<br><strong>Tre algoritmi:</strong><ul><li><strong>LSB</strong> — modifica del bit meno significativo; fino a 3 bpp; PSNR &gt;50 dB; veloce ma fragile alla compressione JPEG</li><li><strong>DWT</strong> — embedding nel dominio delle frequenze wavelet; robusto a JPEG; PSNR 35–45 dB</li><li><strong>PVD</strong> — pixel-value differencing; capacità adattiva; PSNR 45–55 dB; SSIM &gt;0.95</li></ul>Funzionalità: <strong>auto-backup intelligente dei parametri</strong> per il recupero, conversione automatica RGB/RGBA/Grayscale, feedback <strong>PSNR &amp; SSIM</strong> in tempo reale e architettura modulare con CI (Black, isort, ruff).",
		githubUrl: 'https://github.com/GiuseppeBellamacina/Steganography-WebApp',
		externalLink: {
			url: 'https://steg-app.streamlit.app',
			type: 'demo',
			icon: 'fas fa-external-link-alt'
		},
		image: '/assets/projects/stegapp.webp',
		aiCover: true
	},
	{
		title: 'SpazzApp',
		description:
			'Multi-page <strong>Streamlit</strong> web app for automatic monthly cleaning schedule generation between roommates (v2.0, fully rewritten with OOP architecture).<br><strong>Scheduling algorithm scores each candidate assignment:</strong><ul><li>+400 pts — room never cleaned by this person (rotation priority)</li><li>+600 pts — person has the lowest current workload (load balancing)</li><li>+30/+10 pts — weekday vs weekend preference</li><li>Dynamic absence redistribution — recalculates weekly targets automatically</li></ul><strong>Features:</strong> first-week room exclusions · max 3 assignments/day cap · exportable <strong>PNG calendar</strong> · per-person and per-room distribution statistics.',
		techTags: ['Heuristics', 'Streamlit'],
		descriptionIt:
			"Web app <strong>Streamlit</strong> multi-pagina per la generazione automatica di turni di pulizia mensili tra coinquilini (v2.0, completamente riscritta con architettura OOP).<br><strong>L'algoritmo di scheduling assegna un punteggio a ogni candidato:</strong><ul><li>+400 pts — stanza mai pulita da questa persona (priorità di rotazione)</li><li>+600 pts — persona con il carico di lavoro corrente più basso (bilanciamento del carico)</li><li>+30/+10 pts — preferenza giorno feriale vs weekend</li><li>Ridistribuzione dinamica delle assenze — ricalcola automaticamente gli obiettivi settimanali</li></ul><strong>Funzionalità:</strong> esclusioni stanza nella prima settimana · cap di 3 assegnazioni/giorno · <strong>calendario PNG</strong> esportabile · statistiche di distribuzione per persona e per stanza.",
		githubUrl: 'https://github.com/GiuseppeBellamacina/SpazzApp-streamlit',
		externalLink: {
			url: 'https://spazzapp2.streamlit.app',
			type: 'demo',
			icon: 'fas fa-external-link-alt'
		},
		image: '/assets/projects/spazzapp.webp',
		aiCover: true
	},
	{
		title: 'Neuron Shell',
		importance: 3,
		description:
			'Interactive online SSH shell with dashboard and commands for interacting with and monitoring the training of various deep learning models.<br><strong>Key features:</strong><ul><li>Web-based SSH terminal for remote server interaction</li><li>Real-time training dashboard with live metrics</li><li>Commands to control and monitor deep learning experiments</li></ul>Built with <strong>SvelteKit</strong> and <strong>TypeScript</strong>. Currently in active development.',
		techTags: ['SvelteKit', 'TypeScript', 'SSH', 'Deep Learning'],
		descriptionIt:
			"Shell SSH online interattiva con dashboard e comandi per interagire e monitorare l'addestramento di vari modelli di deep learning.<br><strong>Funzionalità chiave:</strong><ul><li>Terminale SSH web-based per interazione con server remoti</li><li>Dashboard di addestramento in tempo reale con metriche live</li><li>Comandi per controllare e monitorare esperimenti di deep learning</li></ul>Costruito con <strong>SvelteKit</strong> e <strong>TypeScript</strong>. Attualmente in fase di sviluppo attivo.",
		githubUrl: 'https://github.com/GiuseppeBellamacina/NeuronShell',
		image: '/assets/projects/neuronshell.webp'
	},
	{
		title: 'Fast Query Ranker',
		description:
			'Mini-project implementing a <strong>query ranker</strong> using <strong>TF-IDF</strong> and <strong>cosine similarity</strong> in both <strong>C++</strong> and <strong>Python</strong>, with comparative benchmarking.<br><strong>Features:</strong><ul><li>TF-IDF computation on a set of documents</li><li>Ranking via cosine similarity with respect to a query</li><li>Benchmark script to compare C++ and Python performance</li></ul><strong>Benchmark results:</strong> 3.3M documents → <strong>C++</strong>: 35.8s, <strong>Python</strong>: 560.9s (speedup 15.6x).',
		techTags: ['C++', 'Python', 'TF-IDF', 'Cosine Similarity'],
		descriptionIt:
			'Mini-progetto che implementa un <strong>query ranker</strong> usando <strong>TF-IDF</strong> e <strong>cosine similarity</strong> sia in <strong>C++</strong> che in <strong>Python</strong>, con benchmark comparativo.<br><strong>Features:</strong><ul><li>Calcolo TF-IDF su un set di documenti</li><li>Ranking tramite similarità coseno rispetto a una query</li><li>Script di benchmark per confrontare le performance tra C++ e Python</li></ul><strong>Risultati benchmark:</strong> 3.3M documenti → <strong>C++</strong>: 35.8s, <strong>Python</strong>: 560.9s (speedup 15.6x).',
		githubUrl: 'https://github.com/GiuseppeBellamacina/fast-query-ranker',
		image: '/assets/projects/ranker.webp',
		aiCover: true
	}
];

export function getProjects(lang: Lang): Project[] {
	if (lang === 'it') {
		return projects.map((p) => ({
			...p,
			description: p.descriptionIt ?? p.description
		}));
	}
	return projects;
}
