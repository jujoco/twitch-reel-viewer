import { vi } from "vitest";

/** @type {SettingsConfig} */
const _settings = {
	languageCode: "EN", // "EN", "ES", "FR", "JP", "UA", etc.
	maxTasksPerUser: 10, // default number 10
	scrollSpeed: 20, // default number 20
	showUsernameColor: true, // true or false
	headerFeature: "timer", // "timer", "commands", "text", "tasks-only"
	headerCustomText: "Custom Text", // HeaderFeature above must be "text"
	botResponsePrefix: "🤖💬 ", // default "🤖💬 "
	testMode: false, // true or false - for testing purposes
};

vi.stubGlobal("_settings", _settings);
