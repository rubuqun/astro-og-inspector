import { MONO_FONT } from './panel-styles.js';

export const SOCIAL_CARDS_STYLES = `
	.og-social-cards {
		box-sizing: border-box;
		width: 100vw;
		max-width: none;
		height: 100vh;
		max-height: none;
		margin: 0;
		padding: 0;
		border: 0;
		background: transparent;
		color: #b8bfce;
		color-scheme: dark;
		font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
		inset: 0;
	}

	.og-social-cards[open] {
		display: grid;
		place-items: center;
		background: rgba(12, 14, 20, 0.72);
	}

	.og-social-cards::backdrop {
		background: transparent;
	}

	.og-sc-panel {
		position: relative;
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		width: min(1184px, calc(100vw - 128px));
		height: min(872px, calc(100vh - 88px));
		border-radius: 16px;
		background: #13151a;
	}

	.og-sc-close {
		position: absolute;
		top: 4px;
		left: calc(100% + 14px);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		width: 36px;
		height: 36px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: #e8eaf1;
		color: #13151a;
		cursor: pointer;
	}

	.og-sc-close:hover {
		background: #ffffff;
	}

	.og-sc-close:focus-visible,
	.og-sc-body:focus-visible,
	.og-sc-format-btn:focus-visible,
	.og-sc-menu-item:focus-visible,
	.og-sc-image-trigger:focus-visible,
	.og-sc-image-option:focus-visible,
	.og-sc-theme-btn:focus-visible,
	.og-sc-site-warning:focus-visible {
		outline: 2px solid #c4a1ff;
		outline-offset: 2px;
	}

	.og-sc-header {
		display: flex;
		flex-shrink: 0;
		flex-wrap: wrap;
		align-items: center;
		gap: 14px 15px;
		box-sizing: border-box;
		min-height: 95px;
		padding: 22px 32px 18px;
		border-bottom: 1px solid #333640;
	}

	.og-sc-heading {
		display: flex;
		flex: 1 1 260px;
		align-items: flex-start;
		gap: 12px;
		min-width: 0;
		margin-right: auto;
	}

	.og-sc-heading-icon {
		display: inline-flex;
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
		width: 24px;
		height: 24px;
		margin-top: 2px;
	}

	.og-sc-title-block {
		min-width: 0;
	}

	.og-sc-title {
		margin: 0;
		color: #f6f7fb;
		font-size: 23px;
		font-weight: 600;
		line-height: 1.2;
		white-space: nowrap;
	}

	.og-sc-url-row {
		display: flex;
		align-items: center;
		gap: 8px;
		min-width: 0;
		margin-top: 5px;
	}

	.og-sc-page-url {
		margin: 0;
		overflow: hidden;
		color: #b8bfce;
		font-family: ${MONO_FONT};
		font-size: 13px;
		line-height: 1.2;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.og-sc-site-warning {
		display: inline-flex;
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		width: 16px;
		height: 16px;
		padding: 0;
		border: 0;
		border-radius: 3px;
		background: none;
		cursor: default;
	}

	.og-sc-site-warning svg {
		display: block;
		flex-shrink: 0;
	}

	.og-sc-site-warning[hidden] {
		display: none;
	}

	.og-sc-controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 15px;
	}

	.og-sc-popover-anchor {
		position: relative;
	}

	.og-sc-formats {
		position: relative;
		display: inline-flex;
		align-items: center;
		box-sizing: border-box;
		height: 40px;
		padding: 3px;
		border-radius: 9px;
		background: #242730;
	}

	.og-sc-format-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		height: 34px;
		padding: 0 20px;
		border: 0;
		border-radius: 7px;
		background: transparent;
		color: #b8bfce;
		font-family: inherit;
		font-size: 13px;
		font-weight: 600;
		line-height: 1.2;
		cursor: pointer;
		white-space: nowrap;
	}

	.og-sc-format-btn[data-format="all"] {
		min-width: 57px;
		padding: 0 18px;
	}

	.og-sc-format-btn[data-format="large"] {
		min-width: 80px;
	}

	.og-sc-format-btn[data-format="compact"] {
		min-width: 106px;
	}

	.og-sc-format-btn[data-format="mobile"] {
		min-width: 97px;
	}

	.og-sc-format-btn[data-more] {
		width: 60px;
		padding: 0;
	}

	.og-sc-format-btn:hover:not([data-active]) {
		color: #f6f7fb;
	}

	.og-sc-format-btn[data-expanded]:not([data-active]) {
		background: #333641;
		color: #f6f7fb;
	}

	.og-sc-format-btn[data-active] {
		background: #494f61;
		color: #f6f7fb;
	}

	.og-sc-format-menu {
		position: absolute;
		top: calc(100% + 7px);
		right: 0;
		z-index: 20;
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		width: 153px;
		padding: 6px;
		border: 1px solid #464a57;
		border-radius: 10px;
		background: #20232c;
		box-shadow: 0 12px 28px rgba(0, 0, 0, 0.42);
	}

	.og-sc-format-menu[hidden],
	.og-sc-image-menu[hidden],
	.og-sc-tooltip[hidden] {
		display: none;
	}

	.og-sc-menu-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		box-sizing: border-box;
		width: 100%;
		height: 39px;
		padding: 0 13px;
		border: 0;
		border-radius: 6px;
		background: transparent;
		color: #f6f7fb;
		font-family: inherit;
		font-size: 14px;
		font-weight: 500;
		line-height: 1.2;
		text-align: left;
		cursor: pointer;
	}

	.og-sc-menu-item:hover,
	.og-sc-menu-item:focus-visible,
	.og-sc-menu-item[aria-checked="true"] {
		background: #3c3653;
	}

	.og-sc-check {
		display: inline-flex;
		flex-shrink: 0;
		align-items: center;
		color: #d5bfff;
	}

	.og-sc-image-trigger {
		display: inline-flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		box-sizing: border-box;
		min-width: 155px;
		max-width: 210px;
		height: 40px;
		padding: 0 14px 0 16px;
		border: 0;
		border-radius: 8px;
		background: #242730;
		color: #f5f6fa;
		font-family: inherit;
		font-size: 13px;
		font-weight: 600;
		line-height: 1.2;
		cursor: pointer;
	}

	.og-sc-image-trigger[data-filtered] {
		background: #43345e;
	}

	.og-sc-image-trigger:hover {
		filter: brightness(1.08);
	}

	.og-sc-image-trigger-label {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.og-sc-image-trigger-chevron {
		display: inline-flex;
		flex-shrink: 0;
		color: #e8eaf1;
	}

	.og-sc-image-menu {
		position: absolute;
		top: calc(100% + 7px);
		right: 0;
		z-index: 20;
		display: flex;
		flex-direction: column;
		gap: 4px;
		box-sizing: border-box;
		width: 308px;
		max-height: 360px;
		padding: 6px;
		overflow-x: hidden;
		overflow-y: auto;
		border-radius: 8px;
		background: #292d37;
		box-shadow: 0 14px 32px rgba(0, 0, 0, 0.45);
		scrollbar-color: #616a7d #20232c;
		scrollbar-width: thin;
	}

	.og-sc-image-option {
		display: flex;
		align-items: center;
		gap: 13px;
		box-sizing: border-box;
		width: 100%;
		padding: 8px 12px 8px 11px;
		border: 0;
		border-radius: 8px;
		background: transparent;
		color: #f5f6fa;
		font-family: inherit;
		text-align: left;
		cursor: pointer;
	}

	.og-sc-image-option[data-all] {
		justify-content: space-between;
		min-height: 34px;
		padding: 0 12px;
		font-size: 13px;
		font-weight: 600;
	}

	.og-sc-image-option:hover:not([aria-checked="true"]),
	.og-sc-image-option:focus-visible:not([aria-checked="true"]) {
		background: #353a47;
	}

	.og-sc-image-option[aria-checked="true"] {
		background: #43345e;
		color: #f4efff;
	}

	.og-sc-option-thumb {
		display: flex;
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		width: 64px;
		height: 32px;
		overflow: hidden;
		border-radius: 3px;
		background: #171922;
		color: #b8bfce;
		font-size: 13px;
		font-weight: 700;
	}

	.og-sc-option-thumb[data-failed] {
		color: #ff7e8d;
	}

	.og-sc-option-thumb img {
		display: block;
		max-width: 100%;
		max-height: 100%;
		object-fit: contain;
	}

	.og-sc-option-text {
		display: flex;
		flex: 1 1 auto;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
	}

	.og-sc-option-title {
		overflow: hidden;
		color: #f5f6fa;
		font-size: 14px;
		font-weight: 600;
		line-height: 1.2;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.og-sc-option-detail {
		overflow: hidden;
		color: #b8bfce;
		font-family: ${MONO_FONT};
		font-size: 12px;
		font-weight: 400;
		line-height: 1.2;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.og-sc-option-detail[data-failed] {
		color: #ffcb6b;
	}

	.og-sc-theme-switch {
		display: inline-flex;
		align-items: center;
		box-sizing: border-box;
		width: 173px;
		height: 36px;
		padding: 3px;
		margin-left: 18px;
		border-radius: 9px;
		background: #22252d;
	}

	.og-sc-theme-btn {
		display: inline-flex;
		flex: 1 1 0;
		align-items: center;
		justify-content: center;
		gap: 7px;
		height: 30px;
		padding: 0 8px;
		border: 0;
		border-radius: 7px;
		background: transparent;
		color: #b8bfce;
		font-family: inherit;
		font-size: 13px;
		font-weight: 500;
		line-height: 1.2;
		cursor: pointer;
	}

	.og-sc-theme-btn:hover:not([aria-pressed="true"]) {
		color: #f6f7fb;
	}

	.og-sc-theme-btn[aria-pressed="true"] {
		background: #414654;
		color: #f6f7fb;
		font-weight: 600;
	}

	.og-sc-tooltip {
		position: absolute;
		z-index: 25;
		box-sizing: border-box;
		width: max-content;
		max-width: 312px;
		padding: 11px 14px;
		border-radius: 9px;
		background: #373d4c;
		color: #f6f7fb;
		font-size: 13px;
		font-weight: 400;
		line-height: 1.35;
		box-shadow: 0 10px 24px rgba(0, 0, 0, 0.36);
		pointer-events: none;
	}

	.og-sc-body {
		--sc-card-bg: #242731;
		--sc-card-ring: transparent;
		--sc-card-fg: #f4f5f8;
		--sc-card-muted: #b8bfce;
		--sc-card-link: #7cc9ff;
		--sc-media-bg: #171922;
		--sc-media-muted: #8b93a7;
		--sc-media-error-fg: #ffcb6b;
		--sc-accent-telegram: #48b4ff;
		--sc-accent-discord: #9195ff;
		--sc-accent-slack: #a2a8b9;

		flex: 1 1 auto;
		min-height: 0;
		padding: 21px 32px 32px;
		overflow-x: hidden;
		overflow-y: auto;
		scrollbar-color: #555b6a #262831;
		scrollbar-width: thin;
	}

	.og-sc-body[data-preview-theme="light"] {
		--sc-card-bg: #f7f8fc;
		--sc-card-ring: #dce1ec;
		--sc-card-fg: #14171f;
		--sc-card-muted: #535b6e;
		--sc-card-link: #0b6bcb;
		--sc-media-bg: #e6e9f2;
		--sc-media-muted: #535b6e;
		--sc-media-error-fg: #8c5100;
		--sc-accent-telegram: #2481cc;
		--sc-accent-discord: #5865f2;
		--sc-accent-slack: #b8bfc9;
	}

	.og-sc-groups {
		display: flex;
		flex-direction: column;
		gap: 28px;
	}

	.og-sc-groups:empty,
	.og-sc-singles-grid:empty {
		display: none;
	}

	.og-sc-platform-heading {
		display: flex;
		align-items: center;
		gap: 10px;
		margin: 0;
		color: #f6f7fb;
		font-size: 16px;
		font-weight: 600;
		line-height: 1.2;
	}

	.og-sc-platform-icon {
		display: inline-flex;
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
		width: 21px;
		height: 21px;
	}

	.og-sc-group-divider {
		height: 1px;
		margin: 11px 0 13px;
		border: 0;
		background: #383c48;
	}

	.og-sc-group-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 360px));
		gap: 24px 20px;
		align-items: start;
	}

	.og-sc-section-divider {
		height: 1px;
		margin: 28px 0 24px;
		border: 0;
		background: #383c48;
	}

	.og-sc-section-divider[hidden] {
		display: none;
	}

	.og-sc-singles-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 360px));
		gap: 32px 20px;
		align-items: start;
	}

	.og-sc-singles-grid[data-mobile-layout] {
		grid-template-columns: repeat(3, minmax(0, 312px));
		gap: 36px 24px;
		padding-left: 36px;
	}

	.og-sc-slot {
		display: flex;
		flex-direction: column;
		min-width: 0;
		max-width: 100%;
	}

	.og-sc-slot[data-width="360"] {
		width: 360px;
	}

	.og-sc-slot[data-width="312"] {
		width: 312px;
	}

	.og-sc-variant-bar,
	.og-sc-single-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		width: 100%;
		min-width: 0;
	}

	.og-sc-variant-bar {
		min-height: 18px;
		margin-bottom: 6px;
	}

	.og-sc-single-bar {
		min-height: 21px;
		margin-bottom: 14px;
	}

	.og-sc-variant-label {
		overflow: hidden;
		color: #b8bfce;
		font-size: 13px;
		font-weight: 500;
		line-height: 1.2;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.og-sc-variant-label[data-declared] {
		color: #ccafff;
	}

	.og-sc-source {
		display: inline-flex;
		align-items: center;
		justify-content: flex-end;
		gap: 6px;
		min-width: 0;
		max-width: 58%;
		margin-left: auto;
	}

	.og-sc-badge {
		display: inline-flex;
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
		width: 18px;
		height: 18px;
		border-radius: 5px;
		color: #161720;
		font-size: 12px;
		font-weight: 600;
		line-height: 1;
	}

	.og-sc-filename {
		overflow: hidden;
		color: #cdd2df;
		font-family: ${MONO_FONT};
		font-size: 12px;
		font-weight: 400;
		line-height: 1.2;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.og-sc-filename[data-empty] {
		color: #8b93a7;
		font-family: inherit;
	}

	/* Simulated cards */
	.og-sc-card {
		position: relative;
		box-sizing: border-box;
		width: 100%;
		overflow: hidden;
		background: var(--sc-card-bg);
		box-shadow: inset 0 0 0 1px var(--sc-card-ring);
		color: var(--sc-card-fg);
	}

	.og-sc-card[data-accent]::before {
		position: absolute;
		top: 0;
		bottom: 0;
		left: 0;
		width: 4px;
		content: "";
	}

	.og-sc-card[data-accent="telegram"]::before {
		background: var(--sc-accent-telegram);
	}

	.og-sc-card[data-accent="discord"]::before {
		background: var(--sc-accent-discord);
	}

	.og-sc-card[data-accent="slack"]::before {
		background: var(--sc-accent-slack);
	}

	.og-sc-card[data-layout="accent-bottom-image"] {
		display: flex;
		flex-direction: column;
		padding: 11px 16px 14px 16px;
	}

	.og-sc-card[data-layout="horizontal-media-left"],
	.og-sc-card[data-layout="horizontal-media-right"] {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 13px;
	}

	.og-sc-card[data-align="center"] {
		align-items: center;
	}

	.og-sc-media {
		position: relative;
		display: flex;
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		background: var(--sc-media-bg);
	}

	.og-sc-card[data-layout="accent-bottom-image"] .og-sc-media {
		width: 100%;
		margin-top: 10px;
		border-radius: 5px;
	}

	.og-sc-card[data-layout="accent-bottom-image"] .og-sc-text:empty + .og-sc-media {
		margin-top: 0;
	}

	.og-sc-media-img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: center;
	}

	.og-sc-media-placeholder {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
		padding: 8px;
		color: var(--sc-media-muted);
		font-size: 12px;
		font-weight: 500;
		text-align: center;
	}

	.og-sc-media-placeholder[data-failed] {
		color: var(--sc-media-error-fg);
	}

	.og-sc-media-error-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 24px;
		height: 24px;
		color: #ff7e8d;
	}

	.og-sc-overlay-title {
		position: absolute;
		bottom: 8px;
		left: 10px;
		max-width: calc(100% - 20px);
		box-sizing: border-box;
		padding: 5px 8px;
		overflow: hidden;
		border-radius: 5px;
		background: rgba(16, 17, 23, 0.9);
		color: #ffffff;
		font-size: 13px;
		font-weight: 500;
		line-height: 1.2;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.og-sc-overlay-title[data-size="lg"] {
		left: 9px;
		max-width: calc(100% - 18px);
		color: #f6f7fb;
		font-size: 14px;
		font-weight: 600;
	}

	.og-sc-text {
		display: flex;
		flex: 1 1 auto;
		flex-direction: column;
		gap: 5px;
		min-width: 0;
	}

	.og-sc-text:empty {
		display: none;
	}

	.og-sc-field {
		margin: 0;
		min-width: 0;
		overflow: hidden;
		overflow-wrap: anywhere;
	}

	.og-sc-field[data-style="title-lg"],
	.og-sc-field[data-style="title-md"],
	.og-sc-field[data-style="title-link-lg"] {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		font-weight: 600;
		line-height: 1.25;
	}

	.og-sc-field[data-style="title-lg"] {
		color: var(--sc-card-fg);
		font-size: 16px;
	}

	.og-sc-field[data-style="title-md"] {
		color: var(--sc-card-fg);
		font-size: 15px;
	}

	.og-sc-field[data-style="title-link-lg"] {
		color: var(--sc-card-link);
		font-size: 15px;
	}

	.og-sc-field[data-style="title-sm"],
	.og-sc-field[data-style="title-link-sm"] {
		font-size: 14px;
		font-weight: 600;
		line-height: 1.25;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.og-sc-field[data-style="title-sm"] {
		color: var(--sc-card-fg);
	}

	.og-sc-field[data-style="title-link-sm"] {
		color: var(--sc-card-link);
	}

	.og-sc-field[data-style="desc-sm"],
	.og-sc-field[data-style="desc-xs"],
	.og-sc-field[data-style="desc-primary"] {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-height: 1.28;
	}

	.og-sc-field[data-style="desc-sm"] {
		color: var(--sc-card-muted);
		font-size: 13px;
	}

	.og-sc-field[data-style="desc-xs"] {
		color: var(--sc-card-muted);
		font-size: 12px;
	}

	.og-sc-field[data-style="desc-primary"] {
		color: var(--sc-card-fg);
		font-size: 13px;
	}

	.og-sc-field[data-style="desc-3"] {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 3;
		color: var(--sc-card-fg);
		font-size: 14px;
		line-height: 1.3;
	}

	.og-sc-field[data-style="url-xs"],
	.og-sc-field[data-style="url-sm"],
	.og-sc-field[data-style="url-md"],
	.og-sc-field[data-style="site-accent"],
	.og-sc-field[data-style="site-accent-xs"],
	.og-sc-field[data-style="site-muted-xs"] {
		line-height: 1.25;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.og-sc-field[data-style="url-xs"] {
		color: var(--sc-card-muted);
		font-size: 11px;
		font-weight: 500;
	}

	.og-sc-field[data-style="url-sm"] {
		color: var(--sc-card-muted);
		font-size: 12px;
		font-weight: 500;
	}

	.og-sc-field[data-style="url-md"] {
		color: var(--sc-card-muted);
		font-size: 13px;
		font-weight: 400;
	}

	.og-sc-field[data-style="site-accent"] {
		color: var(--sc-card-link);
		font-size: 13px;
		font-weight: 600;
	}

	.og-sc-field[data-style="site-accent-xs"] {
		color: var(--sc-card-link);
		font-size: 12px;
		font-weight: 500;
	}

	.og-sc-field[data-style="site-muted-xs"] {
		color: var(--sc-card-muted);
		font-size: 12px;
		font-weight: 500;
	}

	.og-sc-empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 8px;
		padding: 80px 24px;
		text-align: center;
	}

	.og-sc-empty[hidden] {
		display: none;
	}

	.og-sc-empty-title {
		margin: 0;
		color: #f6f7fb;
		font-size: 16px;
		font-weight: 600;
		line-height: 1.25;
	}

	.og-sc-empty-text {
		margin: 0;
		max-width: 440px;
		color: #b8bfce;
		font-size: 14px;
		line-height: 1.4;
	}

	@media (max-width: 1240px) {
		.og-sc-theme-switch {
			margin-left: 0;
		}

		.og-sc-group-grid,
		.og-sc-singles-grid {
			grid-template-columns: repeat(2, minmax(0, 360px));
		}

		.og-sc-singles-grid[data-mobile-layout] {
			grid-template-columns: repeat(2, minmax(0, 312px));
			padding-left: 0;
		}
	}

	@media (max-width: 860px) {
		.og-sc-group-grid,
		.og-sc-singles-grid,
		.og-sc-singles-grid[data-mobile-layout] {
			grid-template-columns: minmax(0, 360px);
		}
	}
`;
