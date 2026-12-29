import { MONO_FONT } from './panel-styles.js';

export const OVERVIEW_STYLES = `
	.og-overview {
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

	.og-overview[open] {
		display: grid;
		place-items: center;
		background: rgba(12, 14, 20, 0.72);
	}

	.og-overview::backdrop {
		background: transparent;
	}

	.og-ov-panel {
		position: relative;
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		width: min(1184px, calc(100vw - 128px));
		height: min(872px, calc(100vh - 88px));
		padding: 28px 32px 32px;
		border-radius: 16px;
		background: #13151a;
	}

	.og-ov-close {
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

	.og-ov-close:hover {
		background: #ffffff;
	}

	.og-ov-close:focus-visible,
	.og-ov-body:focus-visible,
	.og-ov-url:focus-visible {
		outline: 2px solid #c4a1ff;
		outline-offset: 2px;
	}

	.og-ov-header {
		display: flex;
		flex-shrink: 0;
		align-items: flex-start;
		justify-content: space-between;
		gap: 24px;
		padding-bottom: 22px;
		border-bottom: 1px solid #343844;
	}

	.og-ov-title-group {
		min-width: 0;
	}

	.og-ov-title {
		margin: 0;
		color: #f6f7fb;
		font-size: 24px;
		font-weight: 600;
		line-height: 1.2;
	}

	.og-ov-page-url {
		margin: 6px 0 0;
		overflow: hidden;
		color: #b8bfce;
		font-family: ${MONO_FONT};
		font-size: 13px;
		line-height: 1.2;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.og-ov-summary {
		display: flex;
		flex-shrink: 0;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 20px;
		box-sizing: border-box;
		min-height: 38px;
		padding: 0 18px;
		border-radius: 8px;
		background: #232731;
		color: #b8bfce;
		font-size: 14px;
		line-height: 1.2;
	}

	.og-ov-summary[data-tone="warning"] {
		background: #332c26;
		color: #d7c3a6;
	}

	.og-ov-summary-item strong {
		color: #f6f7fb;
		font-weight: 600;
	}

	.og-ov-summary[data-tone="warning"] .og-ov-summary-item strong {
		color: #ffe0ad;
	}

	.og-ov-summary-item[data-kind="failed"],
	.og-ov-summary-item[data-kind="failed"] strong {
		color: #ffcb6b;
	}

	.og-ov-summary-item[data-kind="images"] strong {
		color: #c4a1ff;
	}

	.og-ov-summary-item[data-kind="unknown"] {
		color: #ffcb6b;
		font-size: 13px;
	}

	.og-ov-body {
		flex: 1 1 auto;
		min-height: 0;
		margin: 22px -8px 0 0;
		padding-right: 8px;
		overflow-x: hidden;
		overflow-y: auto;
		scrollbar-color: #616a7d #282c34;
		scrollbar-width: thin;
	}

	.og-ov-grid {
		display: grid;
		grid-auto-rows: 342px;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 20px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.og-ov-empty {
		margin: 64px 0 0;
		color: #b8bfce;
		font-size: 14px;
		text-align: center;
	}

	.og-ov-card {
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		min-width: 0;
		min-height: 0;
		overflow: hidden;
		padding: 12px;
		border-radius: 10px;
		background: #20232c;
	}

	.og-ov-card-header {
		display: flex;
		flex-shrink: 0;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		min-height: 20px;
		margin-bottom: 12px;
		padding: 0 4px;
	}

	.og-ov-card-tag {
		display: flex;
		align-items: center;
		gap: 6px;
		min-width: 0;
		color: #f6f7fb;
		font-size: 14px;
		font-weight: 600;
	}

	.og-ov-badge {
		display: inline-flex;
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
		width: 18px;
		height: 18px;
		border-radius: 5px;
		color: #13151a;
		font-size: 11px;
		font-weight: 700;
		line-height: 1;
	}

	.og-ov-tag-name {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.og-ov-card-status {
		flex-shrink: 0;
		color: #b8bfce;
		font-size: 13px;
		line-height: 1.2;
	}

	.og-ov-card-status[data-failed] {
		color: #ffcb6b;
		font-size: 12px;
		font-weight: 600;
	}

	.og-ov-preview {
		display: flex;
		flex: 1 1 0;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		min-height: 140px;
		padding: 12px;
		border-radius: 6px;
		background: #15171e;
	}

	.og-ov-image {
		display: block;
		max-width: 100%;
		max-height: 100%;
		object-fit: contain;
	}

	.og-ov-error {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
		color: #ffcb6b;
		font-size: 14px;
		font-weight: 500;
	}

	.og-ov-error-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 32px;
		height: 32px;
		border-radius: 50%;
		background: #4a3a1f;
		font-size: 18px;
		font-weight: 700;
		line-height: 1;
	}

	.og-ov-url {
		flex-shrink: 0;
		min-height: 32px;
		max-height: 64px;
		margin: 16px 4px 0;
		overflow-x: hidden;
		overflow-y: auto;
		color: #f6f7fb;
		font-family: ${MONO_FONT};
		font-size: 14px;
		line-height: 16px;
		overflow-wrap: anywhere;
		scrollbar-color: #616a7d #282c34;
		scrollbar-width: thin;
	}

	.og-ov-url[data-external] {
		font-size: 13px;
	}

	.og-ov-origin {
		display: block;
	}

	.og-ov-url[data-external] .og-ov-path {
		color: #b8bfce;
	}

	.og-ov-query {
		color: #c4a1ff;
	}

	.og-ov-hash {
		color: #8b93a7;
	}

	.og-ov-muted {
		color: #8b93a7;
		font-family: inherit;
	}

	.og-ov-meta {
		display: flex;
		flex-shrink: 0;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		margin: 16px 4px 0;
		font-size: 13px;
		line-height: 16px;
	}

	.og-ov-modified {
		display: flex;
		gap: 8px;
		min-width: 0;
	}

	.og-ov-meta-label {
		color: #b8bfce;
		font-size: 12px;
	}

	.og-ov-meta-value {
		color: #f6f7fb;
		font-weight: 500;
	}

	.og-ov-size {
		flex-shrink: 0;
		color: #f6f7fb;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	.og-ov-meta [data-unavailable] {
		color: #8b93a7;
		font-weight: 400;
	}

	@media (max-width: 820px) {
		.og-ov-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
`;
