// Backend API base URL. Set VITE_API_URL (e.g. in .env.production, or as an
// env var at build time) to point at a deployed backend; defaults to the
// local dev backend started via `cd backend && uvicorn main:app --reload`.
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const THEME_COLORS = { primary: '#233d4d', accent: '#fe7f2d' } as const; // charcoal with pumpkin accent
// Alternatives:
// { primary: '#02182B', accent: '#D7263D' } // nights with crimson accent
// { primary: '#1A281E', accent: '#FEFCE0' } // emerald with lime accent
// { primary: '#372F3D', accent: '#FEBCC4' }
// { primary: '#722F37', accent: '#EFDFBB' }

export const APP_CONFIG = {
	brand: {
		title: "Tapp'd",
	},
	// TODO: placeholders. Point these at the real forms before the landing page ships.
	contact: {
		requestMatchUrl: 'https://example.com/request-a-match',
		getInTouchUrl: 'https://example.com/get-in-touch',
	},
	timing: {
		chunkSize: 300,
		// Footage kept in memory, in minutes. Clips longer than this refetch their start on every loop.
		bufferMinutes: 1,
		sleepIntervalMs: 100,
	},
	selection: {
		selectedPointsOpacity: 1,
		unselectedPointsOpacity: 0.3,
	},
	plot: {
		xAxisRange: [-50, 50] as [number, number],
		yAxisRange: [-50, 50] as [number, number],
		markerSize: 15,
		playerNumberFontSize: 9,
		playerNumberColor: '#ffffff',
		markerColor: '#d85e1d',
		focusLineColor: '#d85e1d',
		focusLineWidth: 2,
		rectLineColor: '#d85e1d',
		rectLineWidth: 2,
		rectFillColor: 'rgba(0, 0, 0, 0.2)',
		arrowColor: '#d85e1d',
		arrowWidth: 2.5,
		arrowHeadSize: 10,
		sequenceTrailCarryWidth: 2,
		sequenceTrailCarryHeadSize: 8,
		sequenceTrailPassWidth: 5,
		eventMapArrowWidth: 2,
		eventMapArrowHeadSize: 8,
		eventMapRunOpacity: 0.55, // Off ball runs are fainter than carries, the only arrows on the ball
		eventMapPassWidth: 5,
		teamShapeColor: '#4DD0E1', // A team shape takes its first player's team colour; this is for when none of its players has a team
		teamShapeFillOpacity: 0.25,
		teamShapeStrokeWidth: 2,
		voronoiFillOpacity: 0.2,
		voronoiStrokeColor: 'rgba(255, 255, 255, 0.7)',
		voronoiStrokeWidth: 1,
		passNetworkMinWidth: 1, // A line of the fewest passes
		passNetworkMaxWidth: 9, // A line of the most passes
		passNetworkMinOpacity: 0.35,
		passNetworkMaxOpacity: 0.9,
		highlightRingGap: 5,
		highlightRingWidth: 1,
		paperBackgroundColor: '#ffffff',
		plotBackgroundColor: '#ffffff',
		ballMarkerSize: 7,
		ballMarkerColor: '#FFFFFF',
	},
	events: {
		playerPossession: {
			color: '#FFD60A',
			width: 2,
		},
		passingOption: {
			color: '#32D7FF',
			width: 2,
		},
		onBallEngagement: {
			color: '#FF4D9D',
			width: 2,
		},
		offBallRun: {
			color: '#FF6B3D',
			width: 2,
		},
	},
	theme: {
		colors: THEME_COLORS,
		defaultTeamColors: {
			home: '#3B82F6',
			away: '#EF4444',
		},
		cssVariables: {
			'--app-bg-primary': THEME_COLORS.primary,
			'--app-bg-secondary': '#ffffff4c',
				'--app-bg-accent': THEME_COLORS.accent,
				'--app-bg-accent-light': `${THEME_COLORS.accent}be`,
			'--app-border-color': '#000000',
			'--app-border-radius': '12px',
			'--app-info-font-size': '14px',
			'--app-info-font-color': '#FFFFFFE6',
			'--app-heading-font-size': '18px',
			'--app-heading-font-color': '#000000',
		},
	},
} as const;

export const CHUNK_SIZE = APP_CONFIG.timing.chunkSize;
export const BUFFER_MINUTES = APP_CONFIG.timing.bufferMinutes;
export const SLEEP_INTERVAL = APP_CONFIG.timing.sleepIntervalMs;

export const SELECTED_POINTS_OPACITY = APP_CONFIG.selection.selectedPointsOpacity;
export const UNSELECTED_POINTS_OPACITY = APP_CONFIG.selection.unselectedPointsOpacity;

export const THEME_CSS_VARIABLES = APP_CONFIG.theme.cssVariables;