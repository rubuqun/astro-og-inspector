export const HEADER_STYLES = `
	astro-dev-toolbar-window {
		width: min(640px, calc(100% - 32px));
		max-width: calc(100vw - 32px);
		box-sizing: border-box;
		overflow-x: hidden;
		background: #13151a;
		border-radius: 12px;
		height: 480px;
		max-height: calc(100vh - 96px);
		padding: 20px 24px 14px;
		color: #b8bfce;
		color-scheme: dark;
		font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
	}

	.og-header {
		flex-shrink: 0;
		padding-bottom: 16px;
		border-bottom: 1px solid #333640;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		width: 100%;
		min-width: 0;
		min-height: 23px;
		box-sizing: border-box;
	}

	.og-title-group {
		display: flex;
		align-items: center;
		min-width: 0;
		flex-shrink: 0;
	}

	.og-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 23px;
		height: 23px;
		margin-right: 11px;
		color: #FFFFFF;
		--og-icon-accent: #C4A1FF;
		flex-shrink: 0;
	}

	.og-icon svg {
		width: 23px;
		height: 23px;
		display: block;
	}

	.og-title {
		margin: 0;
		color: #f6f7fb;
		font-size: 18px;
		font-weight: 600;
		line-height: 1.2;
		letter-spacing: 0;
		white-space: nowrap;
	}

	.og-version {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		height: 21px;
		margin-left: 14px;
		padding: 0 7px;
		border-radius: 6px;
		background: #2b2f3a;
		color: #b8bfce;
		font-family: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
		font-size: 12px;
		font-weight: 500;
		line-height: 1.2;
		white-space: nowrap;
		flex-shrink: 0;
	}

	.og-page-url {
		display: block;
		min-width: 0;
		max-width: 100%;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		color: #b8bfce;
		font-family: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
		font-size: 13px;
		font-weight: 400;
		line-height: 1.2;
	}

	@media (max-width: 560px) {
		astro-dev-toolbar-window {
			padding: 16px;
		}

		.og-header {
			flex-direction: column;
			align-items: stretch;
			justify-content: flex-start;
			gap: 8px;
		}

		.og-title-group {
			flex-wrap: wrap;
			column-gap: 10px;
			row-gap: 6px;
			flex-shrink: 1;
		}

		.og-icon {
			margin-right: 0;
		}

		.og-title {
			max-width: 100%;
			overflow: hidden;
			text-overflow: ellipsis;
			font-size: 16px;
		}

		.og-version {
			margin-left: 0;
		}

		.og-page-url {
			width: 100%;
			font-size: 12px;
		}
	}

	@media (max-width: 360px) {
		astro-dev-toolbar-window {
			padding: 14px;
		}

		.og-title-group {
			column-gap: 8px;
		}

		.og-icon {
			width: 20px;
			height: 20px;
		}

		.og-icon svg {
			width: 20px;
			height: 20px;
		}

		.og-title {
			font-size: 15px;
		}

		.og-version {
			height: 19px;
			padding: 0 6px;
			font-size: 11px;
		}
	}
`;

export const MONO_FONT =
	'"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace';

const BODY_STYLES = `
	.og-url-group {
		display: flex;
		align-items: center;
		gap: 8px;
		min-width: 0;
	}

	.og-body {
		display: flex;
		flex: 1 1 auto;
		flex-direction: column;
		min-height: 0;
		margin-top: 13px;
	}

	.og-body[data-empty] .og-images,
	.og-body[data-empty] .og-tags {
		display: none;
	}

	.og-body:not([data-empty]) .og-empty {
		display: none;
	}

	.og-images {
		display: flex;
		flex-shrink: 0;
		gap: 12px;
		margin-bottom: 13px;
	}

	.og-image-group {
		display: flex;
		flex: 1 1 0;
		flex-direction: column;
		gap: 10px;
		min-width: 0;
		box-sizing: border-box;
		padding: 12px 10px;
		border-radius: 8px;
		background: #20232d;
	}

	.og-image-group[data-layout="card"] {
		flex-direction: row;
		align-items: center;
		gap: 12px;
		min-height: 74px;
		padding: 0 10px;
	}

	.og-group-title {
		margin: 0;
		color: #f6f7fb;
		font-size: 14px;
		font-weight: 600;
		line-height: 1.2;
	}

	.og-image-group[data-layout="gallery"] {
		flex-grow: var(--og-count, 1);
		min-width: calc(var(--og-count, 1) * 64px + 20px);
	}

	.og-image-group[data-layout="gallery"] .og-group-title {
		padding-left: 2px;
	}

	.og-gallery {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-around;
		gap: 8px 0;
		min-width: 0;
	}

	.og-cell {
		display: flex;
		flex: 1 1 64px;
		flex-direction: column;
		align-items: center;
		gap: 4px;
		min-width: 0;
		padding: 0 4px;
		text-align: center;
	}

	.og-image-group[data-layout="card"] .og-cell {
		flex: 1 1 auto;
		flex-direction: row;
		gap: 12px;
		padding: 0;
		text-align: left;
	}

	.og-cell-text {
		display: flex;
		flex-direction: column;
		gap: 3px;
		min-width: 0;
		max-width: 100%;
	}

	.og-image-group[data-layout="card"] .og-cell-text {
		gap: 2px;
	}

	.og-thumb {
		display: flex;
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		width: 100%;
		height: 50px;
		border-radius: 4px;
		color: #b8bfce;
		font-size: 16px;
		line-height: 1;
	}

	.og-image-group[data-layout="card"] .og-thumb {
		width: 96px;
	}

	.og-thumb[data-state="empty"],
	.og-thumb[data-state="loading"] {
		background: #2b2f3a;
	}

	.og-thumb[data-state="failed"] {
		background: #3a3326;
		color: #ffcb6b;
		font-weight: 700;
	}

	.og-thumb-image {
		display: block;
		max-width: 100%;
		max-height: 100%;
		object-fit: contain;
	}

	.og-filename {
		overflow: hidden;
		max-width: 100%;
		color: #f6f7fb;
		font-family: ${MONO_FONT};
		font-size: 12px;
		line-height: 1.3;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.og-image-group[data-layout="card"] .og-filename {
		color: #b8bfce;
		font-size: 13px;
	}

	.og-cell-detail {
		color: #b8bfce;
		font-size: 12px;
		line-height: 1.2;
	}

	.og-cell-detail:empty {
		display: none;
	}

	.og-cell-detail[data-failed] {
		color: #ffcb65;
	}

	.og-cell-query {
		overflow: hidden;
		max-width: 100%;
		color: #c4a1ff;
		font-family: ${MONO_FONT};
		font-size: 11px;
		font-weight: 600;
		line-height: 1.2;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.og-cell-query:empty {
		display: none;
	}

	.og-tags {
		flex: 1 1 auto;
		min-height: 0;
		margin: 0 -6px;
		padding: 0 6px 0 6px;
		overflow-x: hidden;
		overflow-y: auto;
		scrollbar-color: #616a7d #282c34;
		scrollbar-width: thin;
	}

	.og-tags:focus-visible,
	.og-button:focus-visible,
	.og-copy:focus-visible,
	.og-badge:focus-visible {
		outline: 2px solid #c4a1ff;
		outline-offset: 2px;
	}

	.og-section + .og-section {
		margin-top: 10px;
	}

	.og-section-title {
		display: flex;
		align-items: center;
		gap: 16px;
		margin: 0 0 6px;
		color: #c4a1ff;
		font-size: 13px;
		font-weight: 600;
		line-height: 1.2;
	}

	.og-section-title::after {
		flex: 1;
		height: 1px;
		background: #333640;
		content: "";
	}

	.og-row-list {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.og-row {
		display: grid;
		grid-template-columns: 180px minmax(0, 1fr) 24px;
		column-gap: 6px;
		align-items: start;
		box-sizing: border-box;
		min-height: 24px;
		padding: 4px 0 4px 6px;
		border-radius: 4px;
		font-size: 13px;
		line-height: 16px;
	}

	.og-row:hover,
	.og-row:focus-within {
		background: #312841;
	}

	.og-tag-name {
		color: #b8bfce;
		font-family: ${MONO_FONT};
		overflow-wrap: anywhere;
	}

	.og-row:hover .og-tag-name,
	.og-row:focus-within .og-tag-name {
		color: #c4a1ff;
	}

	.og-tag-value {
		min-width: 0;
		color: #f6f7fb;
		overflow-wrap: anywhere;
		white-space: pre-wrap;
	}

	.og-badge {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		width: 16px;
		height: 16px;
		margin: 0 0 -3px 8px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		font-family: inherit;
		font-size: 12px;
		font-weight: 700;
		line-height: 1;
		cursor: default;
	}

	.og-badge[data-kind="warning"] {
		background: #ffcb6b;
		color: #20190c;
	}

	.og-badge[data-kind="info"] {
		margin: 0;
		background: #85c4ff;
		color: #0d1f33;
		flex-shrink: 0;
	}

	.og-badge[hidden] {
		display: none;
	}

	.og-copy {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		justify-self: end;
		width: 24px;
		height: 16px;
		padding: 0;
		border: 0;
		background: none;
		color: #c4a1ff;
		cursor: pointer;
		opacity: 0;
	}

	.og-row:hover .og-copy,
	.og-row:focus-within .og-copy,
	.og-copy:focus-visible {
		opacity: 1;
	}

	@media (hover: none) {
		.og-copy {
			opacity: 1;
		}
	}

	.og-no-metadata {
		margin: 0;
		padding: 4px 6px;
		color: #8b93a7;
		font-size: 13px;
		line-height: 16px;
	}

	.og-empty {
		display: flex;
		flex: 1 1 auto;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 8px;
		padding: 16px 0;
		text-align: center;
	}

	.og-empty-icon {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 48px;
		height: 42px;
		margin-bottom: 8px;
		border-radius: 10px;
		background: #292537;
		color: #c4a1ff;
	}

	.og-empty-title {
		margin: 0;
		color: #f4f5fa;
		font-size: 16px;
		font-weight: 600;
		line-height: 1.2;
	}

	.og-empty-text {
		margin: 0;
		color: #b8bfce;
		font-size: 14px;
		font-weight: 500;
		line-height: 1.2;
	}

	.og-footer {
		display: flex;
		flex-shrink: 0;
		flex-wrap: wrap;
		align-items: center;
		justify-content: flex-end;
		gap: 12px;
		margin-top: 11px;
		padding-top: 13px;
		border-top: 1px solid #333640;
	}

	.og-count {
		margin-right: auto;
		color: #b8bfce;
		font-size: 14px;
		font-weight: 500;
		line-height: 1.2;
	}

	.og-actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 12px;
	}

	.og-button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 10px;
		box-sizing: border-box;
		height: 38px;
		padding: 0 22px;
		border: 0;
		border-radius: 7px;
		background: #7734dc;
		color: #f6f7fb;
		font-family: inherit;
		font-size: 14px;
		font-weight: 600;
		line-height: 1.2;
		cursor: pointer;
	}

	.og-button svg {
		flex-shrink: 0;
	}

	.og-button[data-icon-only] {
		width: 38px;
		padding: 0;
	}

	.og-button[data-kind="sponsor"] {
		background: #382638;
		color: #ff91c8;
	}

	.og-button:hover:not(:disabled) {
		filter: brightness(1.12);
	}

	.og-button:disabled {
		opacity: 0.42;
		cursor: not-allowed;
	}

	.og-tooltip {
		position: absolute;
		z-index: 1;
		width: max-content;
		max-width: calc(100% - 16px);
		box-sizing: border-box;
		padding: 11px 14px;
		border-radius: 9px;
		background: #373d4c;
		color: #f6f7fb;
		font-size: 13px;
		line-height: 1.2;
		pointer-events: none;
	}

	.og-tooltip[data-tone="light"] {
		padding: 6px 11px;
		border-radius: 5px;
		background: #ece9f9;
		color: #201c2a;
		font-size: 12px;
		font-weight: 600;
	}

	.og-tooltip[hidden] {
		display: none;
	}

	.og-sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (max-width: 560px) {
		astro-dev-toolbar-window {
			height: auto;
			max-height: calc(100dvh - 96px);
			padding-bottom: 12px;
		}

		.og-images {
			flex-direction: column;
			gap: 8px;
		}

		.og-image-group,
		.og-image-group[data-layout="gallery"] {
			flex-basis: auto;
			min-width: 0;
		}

		.og-row {
			grid-template-columns: minmax(0, 1fr) 24px;
			row-gap: 2px;
		}

		.og-tag-name {
			grid-column: 1;
		}

		.og-tag-value {
			grid-column: 1;
		}

		.og-copy {
			grid-column: 2;
			grid-row: 1 / span 2;
			align-self: center;
		}

		.og-tags {
			flex-basis: 160px;
			min-height: 96px;
		}

		.og-footer {
			gap: 8px;
		}

		.og-count {
			flex-basis: 100%;
		}

		.og-actions {
			flex: 1 1 100%;
			gap: 8px;
		}

		.og-button[data-action] {
			flex: 1 1 auto;
			padding: 0 12px;
		}
	}
`;

export const PANEL_STYLES = HEADER_STYLES + BODY_STYLES;
