# Graph Report - LaLaGreen-Automation-Portal  (2026-12-22)

## Corpus Check
- 337 files · ~301,768 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2784 nodes · 9762 edges · 113 communities (89 shown, 24 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 32 edges (avg confidence: 0.54)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `263ae018`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- calendar.ts
- PPC Top-Up Automation
- Auth & Staff Management
- Package Dependencies (package.json)
- Sponsored Brands Upload - Campaign Data
- shadcn/ui Component Registry Config
- PPC Schedule AI Import
- TypeScript Config
- product-block.tsx
- monday.com Dashboards — Comprehensive Reference
- utils.ts
- Sponsored Brands Bulk XLSX Builder
- Project Docs & External References
- Root Layout
- Root Redirect Page
- ESLint Config
- Next.js Config
- PostCSS Config
- File Icon Asset
- Globe Icon Asset
- Next.js Logo Asset
- Vercel Logo Asset
- Window Icon Asset
- LaLaGreen Automation Portal — Developer Guide
- sp-api.ts
- projects.ts
- page.tsx
- README.md
- AGENTS.md
- Next.js Breaking Changes Notice
- Admin Role Restriction Policy
- portal_session JWT Cookie
- LaLaGreen Automation Portal (Project Overview)
- No Self-Service Signup Policy
- Server Actions {data, error} Return Shape Convention
- Supabase staff Table
- Geist Font (next/font)
- Next.js Documentation
- create-next-app Bootstrapped Project
- Vercel Platform
- build.ts
- projects.ts
- tabs.tsx
- page-header.tsx
- mail.ts
- buildVideoBulk.ts
- skeleton.tsx
- fba-fee-tracker.ts
- product-block.tsx
- fba-fee-calculator.ts
- server.ts
- permissions.ts
- fba-fee-calculator.ts
- getStaffDirectory
- credentials.ts
- session.ts
- page.tsx
- fba-fee-tracker-constants.ts
- page-header.tsx
- nav.ts
- marketplaces.ts
- page.tsx
- build.ts
- dashboard-access-grid.tsx
- marketplaces.ts
- alert-change.tsx
- layout.tsx
- listing-score.ts
- staff-drilldown.tsx
- nav.tsx
- pricing-update.ts
- fba-fee-tracker-view.tsx
- task-form-dialog.tsx
- page-header.tsx
- session.ts
- task-form-dialog.tsx
- page.tsx
- devDependencies
- price-change-plans.ts
- fba-fee-calculator.ts
- restoreMailImpl
- package.json
- nav.tsx
- devDependencies
- vercel.json
- CalendarSummary
- canManageProfiles
- package.json
- session.ts
- canManageProfiles
- listing-table.tsx
- shared.tsx
- staff-drilldown.tsx
- import-templates.ts
- price-list-import.tsx
- marketplaces.ts
- partners.ts
- trends-view.tsx
- permissions.ts
- task-form-dialog.tsx
- chart.tsx
- getMailImage
- use-persisted-state.ts
- LaLaGreen Automation Portal — Developer Guide
- price-change-plans.ts
- Auth System
- sourcing-template.ts
- sku-grouping.ts
- Navigation & Adding a Page
- import-templates.ts
- session.ts
- format.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 306 edges
2. `createServiceClient()` - 235 edges
3. `getSession()` - 174 edges
4. `useT()` - 159 edges
5. `createClient()` - 104 edges
6. `requireItemEdit()` - 73 edges
7. `Button()` - 63 edges
8. `useCanEdit()` - 58 edges
9. `getT()` - 56 edges
10. `assertItemAccess()` - 56 edges

## Surprising Connections (you probably didn't know these)
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/dashboard/profit-analytics/page.tsx → lib/utils.ts
- `SearchableSelect()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/ads-bulk-generator/searchable-select.tsx → lib/utils.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `SortTh()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/search-terms/search-terms-view.tsx → lib/utils.ts

## Import Cycles
- None detected.

## Communities (113 total, 24 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.11
Nodes (40): DayBar(), wrapToDay(), browserZone(), DayRow(), WorkScheduleCard(), getMyWorkSchedule(), getTeamSchedules(), getWorkSchedule() (+32 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.05
Nodes (100): GET(), AcosScheduleCard(), isManualTopUpFuture(), LiveProjectionCard(), LocalSlot(), localZoneAbbr(), ManualSlotPicker(), MarketplaceClock() (+92 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.14
Nodes (48): ManageAccessDialog(), AccessResult, addCalendarMember(), addCalendarMembers(), assertAssigneesAllowed(), CalendarMember, copyTaskToDates(), createTask() (+40 more)

### Community 3 - "Package Dependencies (package.json)"
Cohesion: 0.04
Nodes (47): dependencies, @anthropic-ai/sdk, @base-ui/react, bcryptjs, class-variance-authority, clsx, date-holidays, @dnd-kit/core (+39 more)

### Community 4 - "Sponsored Brands Upload - Campaign Data"
Cohesion: 0.12
Nodes (20): InlineReply(), InlineReplyHandle, InlineReplyProps, MODES, ReplyDraft, SendResult, splitAddresses(), COLORS (+12 more)

### Community 5 - "shadcn/ui Component Registry Config"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 6 - "PPC Schedule AI Import"
Cohesion: 0.11
Nodes (22): MarketplaceOptions(), formatPrice(), MasterListPage(), matchesRegion(), PullFromAmazonSheet(), PullResult, RegionFilter, RegionPicker() (+14 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.11
Nodes (16): PlaceholderPage(), adsBulkGenerator, advertisements, BASE_PATHS, defineNavItem(), finance, goalVsPerformance, inventory (+8 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.15
Nodes (14): Option, SearchableSelect(), ChatPanel(), markdownComponents, TaskFormInner(), todayLocal(), CharCount(), formatWhen() (+6 more)

### Community 10 - "utils.ts"
Cohesion: 0.07
Nodes (52): POST(), WorkflowDiagram(), DeleteFileDialog(), fromForm(), LANG_KEYS, Save, SaveFooter(), Section (+44 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.10
Nodes (33): GET(), changeLine(), dayLabel(), NotificationText, timeText(), timeValue(), useDayLabel(), useNotificationText() (+25 more)

### Community 13 - "Root Layout"
Cohesion: 0.08
Nodes (50): DimsDiff(), dimsText(), FbaFeeTrackerView(), Filter, money(), num(), pct(), relativeTime() (+42 more)

### Community 14 - "Root Redirect Page"
Cohesion: 0.14
Nodes (24): buildRows(), Banded, dimensionalWeightOf(), disposalFromShipping(), expectedDisposalFee(), expectedFbaFee(), FeeInput, fromRows() (+16 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.07
Nodes (27): Ads Bulk Generator tables, Calendar recurrence (`/others/calendar`), Company Inbox blocklist (`mail_blocked_senders`), Database (Supabase), Excel upload templates ("Download template"), Export → edit → import ("Export" buttons), FBA Fee Tracker tables, Feedback (`feedback`, `feedback_events`) (+19 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.08
Nodes (53): AccountSelect(), DepartmentDialog(), KIND_LABELS, knownLocations(), LabelsDialog(), PeopleDialog(), PersonRow(), TopDialog() (+45 more)

### Community 25 - "projects.ts"
Cohesion: 0.15
Nodes (32): WeekView(), CalendarPage(), isViewMode(), monthAnchor(), rangeFor(), VIEW_OPTIONS, ViewMode, createCalendar() (+24 more)

### Community 26 - "page.tsx"
Cohesion: 0.11
Nodes (42): BarLegend(), HourAxis(), Hours(), MinuteRange, UntimedBar(), ZoneSelect(), MiniStat(), rangesOnDate() (+34 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 41 - "build.ts"
Cohesion: 0.33
Nodes (8): RootLayout(), LoginPage(), CORE_VALUES, CoreValue, CoreValues(), getLocale(), getMessages(), getT()

### Community 42 - "projects.ts"
Cohesion: 0.08
Nodes (48): GET(), GET(), workflowAccess(), GET(), sourcingAccess(), GET(), POST(), POST() (+40 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.08
Nodes (58): BulkForm(), LaunchBulkDialog(), LaunchChecklist(), PhaseCard(), Props, StepEditor(), LaunchTab, average() (+50 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.07
Nodes (58): FeeBreakdownBody(), money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPE_CURRENCY, SCOPES (+50 more)

### Community 45 - "mail.ts"
Cohesion: 0.10
Nodes (36): blockTargetOf(), cachedFetchMessages(), cachedRecentEnvelopes(), connectionErrorMessage(), dropPooled(), envelopeSenders(), findTrashMailbox(), folderPath() (+28 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.11
Nodes (46): FactoryForm(), ACTIVE_STAGES, archiveSourcing(), clip(), deleteQuote(), deleteSourcingProduct(), deleteSupplier(), deleteUnusedPhotos() (+38 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.11
Nodes (30): ExcelBody(), InfoRow(), WorkbookImportQuote, WorkbookImportSupplier, compareKey(), isHttpUrl(), MergeKey, QuoteFields (+22 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.13
Nodes (27): foldKey(), foldListeners, initials(), isActive(), memoryPins, NavGroupSection(), NavLeaf(), parseFolds() (+19 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.13
Nodes (37): addRegionsTo(), addSkus(), addSkusGrouped(), applyMasterListSync(), ColumnDetectSchema, ColumnMapping, deleteSku(), detectColumnHeuristically() (+29 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.17
Nodes (21): TaskFormDialog(), WEEKDAY_FULL, WEEKDAY_SHORT, PingButton(), TaskInput, TaskUpdate, MONTH_WEEK_OPTIONS, RepeatRule (+13 more)

### Community 51 - "server.ts"
Cohesion: 0.13
Nodes (23): IncomingCampaign, BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow(), MATCH_LABEL (+15 more)

### Community 52 - "permissions.ts"
Cohesion: 0.09
Nodes (33): GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout(), SearchTermsLayout() (+25 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.09
Nodes (11): OrgChartPage(), ViewOnlyBadge(), PageHeader(), fbaFeeTracker, launchChecklist, listingScore, newProductLaunchWorkflow, partners (+3 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.13
Nodes (31): CalendarSidebar(), DayTasksDialog(), DayView(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS, formatDate() (+23 more)

### Community 56 - "session.ts"
Cohesion: 0.29
Nodes (11): accessSummary(), ManageUsersPage(), localizeNavGroup(), localizeNavItem(), NAV_TEXT_KEYS, NavText(), useLocalizedNav(), useSubgroupLabel() (+3 more)

### Community 57 - "page.tsx"
Cohesion: 0.25
Nodes (16): addBlockedSender(), checkAddress(), clipNote(), duplicateError(), listBlockedSenders(), removeBlockedSender(), requireEdit(), Result (+8 more)

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.39
Nodes (8): daysBefore(), formatDay(), Period, PERIODS, PriceHistoryPanel(), rangeLine(), getSkuPriceHistory(), pct()

### Community 59 - "page-header.tsx"
Cohesion: 0.06
Nodes (47): AccessRow(), CategoryPill(), LengthBar(), BulletRatio(), Count(), Ratio(), Th(), PriorityChip() (+39 more)

### Community 60 - "nav.ts"
Cohesion: 0.05
Nodes (80): AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip() (+72 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.12
Nodes (27): parseMoney(), PriceListDetail(), DownloadTemplateLink(), compute(), Computed, ExchangeRateControl(), Filter, FILTERS (+19 more)

### Community 62 - "page.tsx"
Cohesion: 0.11
Nodes (42): AddPriceDialog(), formatPercent(), ImportPricesSheet(), PriceCell(), PriceRow(), ProductsView(), ReadSheet, addProductPrice() (+34 more)

### Community 63 - "build.ts"
Cohesion: 0.29
Nodes (11): PriceType, amountOf(), applyPlanSync(), HEADERS, norm(), parsePlanSheet(), planSync(), PlanSyncRow (+3 more)

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.20
Nodes (13): AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts, parseLayout(), readLayout() (+5 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.11
Nodes (24): BrandLibrarySection(), STEPS, WizardStep, Preset, AssetsSection(), BrandsSection(), KeywordGarageSection(), useCanEdit() (+16 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.16
Nodes (30): DeleteScopeDialog(), SCOPE_OPTIONS, NameCalendarDialog(), ACCOUNT_NAMES, BlockedSendersDialog(), formatDay(), Factory, BulkNotesDialog() (+22 more)

### Community 67 - "layout.tsx"
Cohesion: 0.11
Nodes (35): isoDaysAgo(), pct(), ProductFilter, relativeTime(), Row, SearchTermsView(), SortKey, SortTh() (+27 more)

### Community 68 - "listing-score.ts"
Cohesion: 0.19
Nodes (25): GET(), GET(), BrandRow, COUNTRIES, createBrand(), createKeywordTheme(), createVideoAsset(), deleteBrand() (+17 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.18
Nodes (18): analyzeBulkPriceImport(), ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedPriceImportSheet, detectTargetColumnHeuristically(), extractRowsFromSheet() (+10 more)

### Community 70 - "nav.tsx"
Cohesion: 0.11
Nodes (31): AlertRankCell(), AsinDetail(), buildRows(), CategoryRank, Delta(), Filter, KIND_SEVERITY, rankText() (+23 more)

### Community 71 - "pricing-update.ts"
Cohesion: 0.13
Nodes (19): IMAGE_KINDS, POST(), FILE_KINDS, isQuoteStatus(), isWorkbookName(), parseRefs(), QUOTE_FIELD_COLUMNS, QUOTE_STATUS_ZH (+11 more)

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.12
Nodes (30): PartnerGrid(), PartnersView(), PicNames(), pricesHref(), Row, withField(), cleanShortName(), createPartner() (+22 more)

### Community 73 - "task-form-dialog.tsx"
Cohesion: 0.28
Nodes (7): PriceListPage(), FeedbackPage(), listFeedback(), toItem(), feedback, priceList, getItemAccess()

### Community 74 - "page-header.tsx"
Cohesion: 0.15
Nodes (18): CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, threadKey(), viewKey(), listMailAccounts() (+10 more)

### Community 75 - "session.ts"
Cohesion: 0.08
Nodes (47): EMPTY_ACCESS, StaffMember, DirectoryEntry, JobRoleEditor(), TeamPage(), changeOwnPassword(), createStaffMember(), deleteStaffMember() (+39 more)

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.11
Nodes (32): blockIssues(), BlockSummary, buildCampaigns(), buildName(), Campaign, campaignCountForBlock(), distributeKeywords(), shuffle() (+24 more)

### Community 77 - "page.tsx"
Cohesion: 0.14
Nodes (21): addPriceListSku(), allRangeSkus(), CostRow, getPriceList(), importPriceList(), loadStoredRanges(), MergedRange, mergeRow() (+13 more)

### Community 78 - "devDependencies"
Cohesion: 0.22
Nodes (8): MasterListSyncPreview, EXPORT_KINDS, ExportKind, NOT_AN_EXPORT, SyncDeletion, SyncInfo, PriceListImportPreview, SourcingImportPreview

### Community 79 - "price-change-plans.ts"
Cohesion: 0.13
Nodes (28): budgetFor(), POST(), AD_GROUP_MEDIA, AD_MEDIA, AdsCountry, adsHeaders(), adsPost(), AdsProfile (+20 more)

### Community 80 - "fba-fee-calculator.ts"
Cohesion: 0.20
Nodes (11): Avatar(), AVATAR_COLORS, avatarColor(), formatThreadDate(), MessageBody(), recipientsLine(), splitQuoted(), ThreadView() (+3 more)

### Community 81 - "restoreMailImpl"
Cohesion: 0.09
Nodes (38): fetchSkuDetail(), fetchSkuPricing(), requireStaff(), marketplace, MARKETPLACE_CODES, MARKETPLACE_IDS, MarketplaceCode, Region (+30 more)

### Community 82 - "package.json"
Cohesion: 0.08
Nodes (38): RFC-5322, buildRawMessage(), CRLF, dedupeAddresses(), encodeHeaderText(), extractText(), fetchMessages(), findImageParts() (+30 more)

### Community 83 - "nav.tsx"
Cohesion: 0.07
Nodes (69): BANDS, compareRows(), Filter, imagesMissing(), ListingScoreView(), OPPORTUNITIES, Row, SORT_VALUE (+61 more)

### Community 84 - "devDependencies"
Cohesion: 0.50
Nodes (3): GET(), STATUS, MailRole

### Community 86 - "CalendarSummary"
Cohesion: 0.10
Nodes (55): HistoryList(), LevelBadge(), NewBadge(), skillHref(), skillText(), CoverageBar(), PersonChip(), SkillDetailView() (+47 more)

### Community 87 - "canManageProfiles"
Cohesion: 0.35
Nodes (10): ALLOWED_STYLE_PROPS, ALLOWED_TAGS, decodeEntities(), emailHtmlToText(), escapeHtml(), sanitizeAttrs(), sanitizeEmailHtml(), sanitizeStyle() (+2 more)

### Community 88 - "package.json"
Cohesion: 0.13
Nodes (27): daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice(), HistoryTable(), NewBulkPricePlanSheet(), NewPricePlanSheet(), nextStepPrice() (+19 more)

### Community 89 - "session.ts"
Cohesion: 0.33
Nodes (6): sendAiChatMessage(), getStaffDirectory(), generateAssistantReply(), chatToolDefinitions, runChatTool(), SUBGROUP_LABELS

### Community 91 - "listing-table.tsx"
Cohesion: 0.15
Nodes (22): FeedbackWidget(), listeners, readHidden(), subscribe(), writeHidden(), addFeedbackNote(), cleanNote(), deleteFeedback() (+14 more)

### Community 92 - "shared.tsx"
Cohesion: 0.24
Nodes (7): ImportRequestsSheet(), ProductDialog(), ConfirmDialog(), SourcingImg(), SourcingView(), sourcing, SourcingView

### Community 93 - "staff-drilldown.tsx"
Cohesion: 0.18
Nodes (14): IncomingCampaign, ResolveErr, resolveMarketplace(), ResolveOk, BaseCampaignInput, budgetFor(), buildSponsoredBrandsBulk(), CampaignInput (+6 more)

### Community 94 - "import-templates.ts"
Cohesion: 0.21
Nodes (15): bulkImportListingNotes(), BulkNotesResult, getListingScoreOverview(), ListingNotesInput, NOTE_COLUMN_LABELS, NoteColumn, noteColumnFor(), requireEditor() (+7 more)

### Community 95 - "price-list-import.tsx"
Cohesion: 0.15
Nodes (17): AddSkuDialog(), EMPTY_FORM, FlexibilityHint(), ImportPriceListSheet(), SHORT_LABEL, showValue(), FLEXIBILITY_HELP, FLEXIBILITY_OPTIONS (+9 more)

### Community 96 - "marketplaces.ts"
Cohesion: 0.33
Nodes (11): cellText(), ImportColumn, normalize(), Parsed, parseFlexibility(), parseMoney(), parsePcs(), parsePriceListMatrix() (+3 more)

### Community 97 - "partners.ts"
Cohesion: 0.12
Nodes (34): distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), AdsBulkGeneratorPage(), Step, Block (+26 more)

### Community 98 - "trends-view.tsx"
Cohesion: 0.16
Nodes (23): FactoryDialog(), QuoteDialog(), QuoteForm(), WIDE_FIELDS, ExcelViewer(), Column, FactoryCard(), importedSpan() (+15 more)

### Community 100 - "task-form-dialog.tsx"
Cohesion: 0.17
Nodes (16): ActionResult, BrandLibraryItem, TYPE_LABEL, DeleteConfirm(), DownloadSourcingTemplate(), Topbar(), CardAction(), CardDescription() (+8 more)

### Community 101 - "chart.tsx"
Cohesion: 0.15
Nodes (21): LoginForm(), LEVEL_COLOR, Card(), CardContent(), CardHeader(), CardTitle(), ChartConfig, ChartContainer() (+13 more)

### Community 102 - "getMailImage"
Cohesion: 0.67
Nodes (3): AccessibleCalendar, CalendarSummary, CalendarRole

### Community 103 - "use-persisted-state.ts"
Cohesion: 0.24
Nodes (13): SourcingProductInput, SourcingRef, cellText(), ID_ALIASES, normalizeHeader(), parseLinkCell(), parsePriority(), parseSourcingMatrix() (+5 more)

### Community 104 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.18
Nodes (10): Architecture, Default page (`staff.default_page`), graphify, Internationalization (English / 中文), Key Conventions, Key File Reference, LaLaGreen Automation Portal — Developer Guide, Page Header Component (+2 more)

### Community 105 - "price-change-plans.ts"
Cohesion: 0.19
Nodes (16): ActivePlan(), formatWhen(), PlansMini(), ProfitFigures(), ProfitTile(), RangeEditor(), PriceTrend(), Marker() (+8 more)

### Community 106 - "Auth System"
Cohesion: 0.22
Nodes (9): Adding a new staff member, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Auth System, Environment variables, How it works, Login flow, Page access levels (view-only vs edit), Public routes (no auth required) (+1 more)

### Community 108 - "sourcing-template.ts"
Cohesion: 0.29
Nodes (13): SOURCING_IMPORT_COLUMNS, addExampleSheet(), addInstructionsSheet(), buildSourcingTemplate(), EXAMPLE_ROWS, EXPORT_COLUMNS, EXPORT_RULES, fill() (+5 more)

### Community 111 - "sku-grouping.ts"
Cohesion: 0.47
Nodes (4): InsertionPlan, naturalCompare(), planInsertions(), skuPrefix()

### Community 112 - "Navigation & Adding a Page"
Cohesion: 0.50
Nodes (4): Adding a Layer-1 group, Adding a page to an existing group, Adding an API route, Navigation & Adding a Page

### Community 120 - "import-templates.ts"
Cohesion: 0.12
Nodes (22): MATERIALS, TERMS, TIERS, linkCells(), ExportMarker, Cell, ENTRIES, addExampleSheet() (+14 more)

### Community 124 - "session.ts"
Cohesion: 0.15
Nodes (18): POST(), POST(), Sidebar(), sendBroadcast(), toLocale(), setLocaleCookie(), landingPathFor(), PermissionSet (+10 more)

### Community 128 - "format.ts"
Cohesion: 0.12
Nodes (29): inter, metadata, DeleteEventTransfers(), DefaultPageCard(), LanguageCard(), PasswordField(), SettingsPage(), DashboardLink() (+21 more)

## Knowledge Gaps
- **485 isolated node(s):** `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem` (+480 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `format.ts`, `calendar.ts`, `Sponsored Brands Upload - Campaign Data`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `Root Layout`, `sp-api.ts`, `page.tsx`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `skeleton.tsx`, `fba-fee-tracker.ts`, `fba-fee-calculator.ts`, `getStaffDirectory`, `fba-fee-tracker-constants.ts`, `nav.ts`, `marketplaces.ts`, `page.tsx`, `dashboard-access-grid.tsx`, `marketplaces.ts`, `alert-change.tsx`, `layout.tsx`, `listing-score.ts`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `page-header.tsx`, `session.ts`, `task-form-dialog.tsx`, `fba-fee-calculator.ts`, `nav.tsx`, `CalendarSummary`, `package.json`, `listing-table.tsx`, `shared.tsx`, `price-list-import.tsx`, `partners.ts`, `trends-view.tsx`, `permissions.ts`, `task-form-dialog.tsx`, `chart.tsx`, `price-change-plans.ts`, `session.ts`?**
  _High betweenness centrality (0.140) - this node is a cross-community bridge._
- **Why does `getSession()` connect `projects.ts` to `calendar.ts`, `PPC Top-Up Automation`, `Auth & Staff Management`, `Sponsored Brands Bulk XLSX Builder`, `Root Layout`, `sp-api.ts`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `product-block.tsx`, `server.ts`, `permissions.ts`, `page.tsx`, `nav.ts`, `page.tsx`, `build.ts`, `marketplaces.ts`, `layout.tsx`, `listing-score.ts`, `staff-drilldown.tsx`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page-header.tsx`, `session.ts`, `page.tsx`, `price-change-plans.ts`, `restoreMailImpl`, `package.json`, `CalendarSummary`, `package.json`, `session.ts`, `listing-table.tsx`, `staff-drilldown.tsx`, `import-templates.ts`, `partners.ts`, `session.ts`?**
  _High betweenness centrality (0.105) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `listing-score.ts` to `calendar.ts`, `PPC Top-Up Automation`, `Auth & Staff Management`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `Root Layout`, `sp-api.ts`, `projects.ts`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `product-block.tsx`, `page.tsx`, `nav.ts`, `marketplaces.ts`, `page.tsx`, `build.ts`, `layout.tsx`, `nav.tsx`, `pricing-update.ts`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `session.ts`, `page.tsx`, `CalendarSummary`, `package.json`, `listing-table.tsx`, `import-templates.ts`, `partners.ts`, `session.ts`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **What connects `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY` to the rest of the system?**
  _488 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `calendar.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10852713178294573 - nodes in this community are weakly interconnected._
- **Should `PPC Top-Up Automation` be split into smaller, more focused modules?**
  _Cohesion score 0.05067466266866567 - nodes in this community are weakly interconnected._
- **Should `Auth & Staff Management` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._