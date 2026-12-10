# Graph Report - LaLaGreen-Automation-Portal  (2026-12-10)

## Corpus Check
- 319 files · ~277,208 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2613 nodes · 9026 edges · 98 communities (75 shown, 23 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 31 edges (avg confidence: 0.53)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4702ca5e`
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
- staff-drilldown.tsx
- marketplaces.ts
- partners.ts
- trends-view.tsx
- chart.tsx
- use-persisted-state.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 292 edges
2. `createServiceClient()` - 215 edges
3. `getSession()` - 168 edges
4. `useT()` - 137 edges
5. `createClient()` - 103 edges
6. `requireItemEdit()` - 69 edges
7. `Button()` - 58 edges
8. `assertItemAccess()` - 54 edges
9. `useCanEdit()` - 52 edges
10. `getT()` - 51 edges

## Surprising Connections (you probably didn't know these)
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/dashboard/profit-analytics/page.tsx → lib/utils.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `SortTh()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/search-terms/search-terms-view.tsx → lib/utils.ts
- `SortTh()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/search-terms/search-terms-view.tsx → lib/utils.ts

## Import Cycles
- None detected.

## Communities (98 total, 23 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.16
Nodes (21): buildRows(), DimsDiff(), dimsText(), FbaFeeTrackerView(), Filter, money(), num(), pct() (+13 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.05
Nodes (99): GET(), AcosScheduleCard(), isManualTopUpFuture(), LiveProjectionCard(), LocalSlot(), localZoneAbbr(), MarketplaceClock(), nextUpcomingSlot() (+91 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.14
Nodes (51): AccessResult, addCalendarMember(), addCalendarMembers(), assertAssigneesAllowed(), copyTaskToDates(), createTask(), deleteCalendar(), deleteOccurrences() (+43 more)

### Community 3 - "Package Dependencies (package.json)"
Cohesion: 0.08
Nodes (26): dependencies, @anthropic-ai/sdk, @base-ui/react, bcryptjs, class-variance-authority, clsx, date-holidays, @dnd-kit/core (+18 more)

### Community 4 - "Sponsored Brands Upload - Campaign Data"
Cohesion: 0.12
Nodes (20): InlineReply(), InlineReplyHandle, InlineReplyProps, MODES, ReplyDraft, SendResult, splitAddresses(), COLORS (+12 more)

### Community 5 - "shadcn/ui Component Registry Config"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 6 - "PPC Schedule AI Import"
Cohesion: 0.17
Nodes (25): wrapToDay(), viewerZone(), browserZone(), DayRow(), WorkScheduleCard(), getMyWorkSchedule(), getTeamSchedules(), getWorkSchedule() (+17 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.06
Nodes (30): PriceListPage(), OrgChartPage(), PageHeader(), PlaceholderPage(), adsBulkGenerator, advertisements, BASE_PATHS, bulkCampaignUpload (+22 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.25
Nodes (19): compareProfileTasks(), NewTeamDialog(), PersonChip(), StaffProfileView(), TaskPriorityPill(), addFunctionalManager(), addTeamMember(), createTeam() (+11 more)

### Community 10 - "utils.ts"
Cohesion: 0.08
Nodes (44): WorkflowDiagram(), DeleteFileDialog(), TeamEditDialog(), UploadDialog(), EditStepButton(), FileList(), fill(), Segmented() (+36 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.16
Nodes (20): changeLine(), dayLabel(), NotificationText, timeText(), timeValue(), useDayLabel(), useNotificationText(), useRelativeTime() (+12 more)

### Community 13 - "Root Layout"
Cohesion: 0.18
Nodes (19): BulkDimsResult, bulkUpdateTrueDims(), daysBefore(), DimsInput, DimsJson, FbaFeeOverview, getFbaFeeOverview(), getSkuFeeHistory() (+11 more)

### Community 14 - "Root Redirect Page"
Cohesion: 0.16
Nodes (17): Banded, expectedFbaFee(), FeeInput, fromRows(), incremental(), IncrementalRate, priceBandOf(), RateTables (+9 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.04
Nodes (48): Adding a Layer-1 group, Adding a new staff member, Adding a page to an existing group, Adding an API route, Ads Bulk Generator tables, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Architecture, Auth System (+40 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.06
Nodes (69): PasswordField(), CategoryPill(), FeedbackList(), FIXED_PAGES, PAGES, usePageLabel(), LoginForm(), PriorityChip() (+61 more)

### Community 25 - "projects.ts"
Cohesion: 0.13
Nodes (25): ManageAccessDialog(), TaskFormDialog(), WEEKDAY_FULL, WEEKDAY_SHORT, PingButton(), AccessibleCalendar, CalendarMember, CalendarSummary (+17 more)

### Community 26 - "page.tsx"
Cohesion: 0.10
Nodes (51): BarLegend(), DayBar(), HourAxis(), Hours(), MinuteRange, ZoneSelect(), rangesOnDate(), StaffScheduleView() (+43 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 41 - "build.ts"
Cohesion: 0.15
Nodes (11): inter, metadata, LanguageCard(), StaffDrilldown(), Tab, I18nContext, I18nProvider(), useI18n() (+3 more)

### Community 42 - "projects.ts"
Cohesion: 0.16
Nodes (18): GET(), workflowAccess(), GET(), POST(), sourcingAccess(), GET(), IMAGE_KINDS, POST() (+10 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.25
Nodes (13): blockIssues(), BlockSummary, buildCampaigns(), buildName(), Campaign, campaignCountForBlock(), distributeKeywords(), shuffle() (+5 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.07
Nodes (58): FeeBreakdownBody(), money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPE_CURRENCY, SCOPES (+50 more)

### Community 45 - "mail.ts"
Cohesion: 0.09
Nodes (38): GET(), STATUS, blockTargetOf(), cachedFetchMessages(), connectionErrorMessage(), dropPooled(), envelopeSenders(), findTrashMailbox() (+30 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.09
Nodes (52): LoginPage(), submitFeedback(), saveWorkflowContent(), archiveSourcing(), clip(), deleteQuote(), deleteSourcingProduct(), deleteSupplier() (+44 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.06
Nodes (88): NameCalendarDialog(), PingCandidate, PingResult, announceNotificationsChanged(), markdownComponents, FactoryDialog(), FactoryForm(), QuoteDialog() (+80 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.09
Nodes (35): PortalLayout(), DashboardLink(), parseCount(), parseList(), useNotifications(), usePoll(), useUnreadCount(), foldKey() (+27 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.25
Nodes (13): ActivePlan(), formatWhen(), parseMoney(), PlansMini(), ProfitFigures(), ProfitTile(), RangeEditor(), PriceTrend() (+5 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.20
Nodes (18): EventLine(), PageGuideDialog(), HistoryList(), skillHref(), skillText(), SkillDetailView(), SkillProgress(), SkillsMatrix() (+10 more)

### Community 51 - "server.ts"
Cohesion: 0.13
Nodes (24): IncomingCampaign, POST(), BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow() (+16 more)

### Community 52 - "permissions.ts"
Cohesion: 0.08
Nodes (34): Home(), GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout() (+26 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.15
Nodes (13): devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, tsx, @types/bcryptjs, @types/mailparser (+5 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.12
Nodes (53): DayTasksDialog(), DayView(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS, formatDate(), Result (+45 more)

### Community 56 - "session.ts"
Cohesion: 0.22
Nodes (8): name, private, scripts, build, dev, lint, start, version

### Community 57 - "page.tsx"
Cohesion: 0.20
Nodes (20): ACCOUNT_NAMES, BlockedSendersDialog(), formatDay(), addBlockedSender(), checkAddress(), clipNote(), duplicateError(), listBlockedSenders() (+12 more)

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.31
Nodes (9): daysBefore(), formatDay(), Period, PERIODS, PriceHistoryPanel(), rangeLine(), getSkuPriceHistory(), priceChanges() (+1 more)

### Community 59 - "page-header.tsx"
Cohesion: 0.07
Nodes (49): BrandLibrarySection(), SearchableSelect(), CalendarSidebar(), BrandsSection(), KeywordGarageSection(), useCanEdit(), LengthBar(), BulletRatio() (+41 more)

### Community 60 - "nav.ts"
Cohesion: 0.09
Nodes (34): AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip() (+26 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.13
Nodes (27): PriceListDetail(), AddSkuDialog(), DownloadTemplateLink(), compute(), Computed, ExchangeRateControl(), Filter, FILTERS (+19 more)

### Community 62 - "page.tsx"
Cohesion: 0.08
Nodes (43): addProductPrice(), cleanDetails(), cleanPrice(), deleteProductPrice(), getPriceForSku(), importProductPrices(), listFactories(), listProductPrices() (+35 more)

### Community 63 - "build.ts"
Cohesion: 0.33
Nodes (6): FeeAlert, ALERT_CAUSES, ALERT_KIND_LABELS, ALERT_KINDS, AlertCause, AlertKind

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.14
Nodes (21): DefaultPageCard(), AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts, parseLayout() (+13 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.14
Nodes (22): ActionResult, BrandLibraryItem, Option, COUNTRIES, DeleteConfirm(), EMPTY_FORM, ImportPriceListSheet(), SHORT_LABEL (+14 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.40
Nodes (4): DeleteScopeDialog(), SCOPE_OPTIONS, DialogClose(), DeleteScope

### Community 67 - "layout.tsx"
Cohesion: 0.11
Nodes (34): isoDaysAgo(), pct(), ProductFilter, relativeTime(), Row, SearchTermsView(), SortKey, SortTh() (+26 more)

### Community 68 - "listing-score.ts"
Cohesion: 0.13
Nodes (37): createBrand(), createKeywordTheme(), createVideoAsset(), deleteBrand(), deleteKeywordTheme(), deleteKeywordThemes(), deletePreset(), deleteProduct() (+29 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.16
Nodes (19): analyzeBulkPriceImport(), ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedPriceImportSheet, detectTargetColumnHeuristically(), extractRowsFromSheet() (+11 more)

### Community 70 - "nav.tsx"
Cohesion: 0.11
Nodes (32): AlertRankCell(), AsinDetail(), buildRows(), CategoryRank, Delta(), Filter, KIND_SEVERITY, rankText() (+24 more)

### Community 71 - "pricing-update.ts"
Cohesion: 0.50
Nodes (4): EXCLUDED, getHolidayTasks(), getInstances(), HOLIDAY_COUNTRIES

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.12
Nodes (28): PartnerGrid(), PartnersView(), pricesHref(), Row, withField(), cleanShortName(), createPartner(), deletePartner() (+20 more)

### Community 73 - "task-form-dialog.tsx"
Cohesion: 0.11
Nodes (41): DashboardPage(), SkillsOverviewPage(), PageGuideButton(), sendBroadcast(), getOrgChart(), getPageGuide(), normalizePath(), PageGuide (+33 more)

### Community 74 - "page-header.tsx"
Cohesion: 0.15
Nodes (18): CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, threadKey(), viewKey(), listMailAccounts() (+10 more)

### Community 75 - "session.ts"
Cohesion: 0.08
Nodes (48): AccessRow(), accessSummary(), EMPTY_ACCESS, ManageUsersPage(), StaffMember, SettingsPage(), DirectoryEntry, JobRoleEditor() (+40 more)

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.11
Nodes (31): UPLOADABLE_COUNTRIES, UploadResponse, Asset, Block, Brand, newBlock(), Preset, ProductBlock() (+23 more)

### Community 77 - "page.tsx"
Cohesion: 0.14
Nodes (24): addPriceListSku(), CostRow, getPriceList(), importPriceList(), listSkuPricePlans(), loadStoredRanges(), MergedRange, mergeRow() (+16 more)

### Community 78 - "devDependencies"
Cohesion: 0.18
Nodes (15): POST(), POST(), toLocale(), setLocaleCookie(), landingPathFor(), NO_VIEW_ONLY, resolveAll(), clearSessionCookie() (+7 more)

### Community 79 - "price-change-plans.ts"
Cohesion: 0.08
Nodes (45): POST(), BrandRow, IncomingCampaign, ResolveErr, resolveMarketplace(), ResolveOk, budgetFor(), POST() (+37 more)

### Community 80 - "fba-fee-calculator.ts"
Cohesion: 0.20
Nodes (11): Avatar(), AVATAR_COLORS, avatarColor(), formatThreadDate(), MessageBody(), recipientsLine(), splitQuoted(), ThreadView() (+3 more)

### Community 81 - "restoreMailImpl"
Cohesion: 0.06
Nodes (67): RegionPicker(), RegionTag(), addRegionsTo(), addSkus(), addSkusGrouped(), ColumnDetectSchema, ColumnMapping, deleteSku() (+59 more)

### Community 82 - "package.json"
Cohesion: 0.08
Nodes (40): RFC-5322, buildRawMessage(), cachedRecentEnvelopes(), CRLF, dedupeAddresses(), encodeHeaderText(), extractText(), fetchMessages() (+32 more)

### Community 83 - "nav.tsx"
Cohesion: 0.05
Nodes (86): BANDS, compareRows(), Filter, imagesMissing(), ListingScoreView(), OPPORTUNITIES, Row, SORT_VALUE (+78 more)

### Community 84 - "devDependencies"
Cohesion: 0.11
Nodes (23): RootLayout(), CORE_VALUES, CoreValue, CoreValues(), BroadcastButton(), BroadcastCandidate, UpcomingEvent, UpcomingTask (+15 more)

### Community 86 - "CalendarSummary"
Cohesion: 0.11
Nodes (40): LevelBadge(), NewBadge(), LevelFilter, clearStaffSkill(), createSkill(), fetchAllRows(), getSkillDetail(), getSkillsOverview() (+32 more)

### Community 87 - "canManageProfiles"
Cohesion: 0.35
Nodes (10): ALLOWED_STYLE_PROPS, ALLOWED_TAGS, decodeEntities(), emailHtmlToText(), escapeHtml(), sanitizeAttrs(), sanitizeEmailHtml(), sanitizeStyle() (+2 more)

### Community 88 - "package.json"
Cohesion: 0.08
Nodes (41): daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice(), HistoryTable(), MarketplaceOptions(), NewBulkPricePlanSheet(), NewPricePlanSheet() (+33 more)

### Community 89 - "session.ts"
Cohesion: 0.22
Nodes (8): ChatPanel(), markdownComponents, sendAiChatMessage(), ChatMessage, generateAssistantReply(), chatToolDefinitions, runChatTool(), SUBGROUP_LABELS

### Community 91 - "listing-table.tsx"
Cohesion: 0.12
Nodes (26): FeedbackPage(), FeedbackRow(), FeedbackWidget(), listeners, readHidden(), subscribe(), writeHidden(), addFeedbackNote() (+18 more)

### Community 93 - "staff-drilldown.tsx"
Cohesion: 0.36
Nodes (8): GET(), countUnread(), getUnreadNotificationCount(), listNotifications(), markAllNotificationsRead(), markNotificationRead(), Row, toNotification()

### Community 96 - "marketplaces.ts"
Cohesion: 0.14
Nodes (22): GET(), FlexibilityHint(), FLEXIBILITY_HELP, FLEXIBILITY_OPTIONS, cellText(), IMPORT_COLUMNS, ImportColumn, ImportField (+14 more)

### Community 97 - "partners.ts"
Cohesion: 0.09
Nodes (43): distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), AdsBulkGeneratorPage(), Step, Block (+35 more)

### Community 98 - "trends-view.tsx"
Cohesion: 0.43
Nodes (6): listeners, memory, readRaw(), subscribe(), usePersistedState(), writeRaw()

### Community 101 - "chart.tsx"
Cohesion: 0.15
Nodes (24): CoverageBar(), PersonChip(), LEVEL_COLOR, MiniStat(), Period, Card(), CardContent(), CardHeader() (+16 more)

### Community 103 - "use-persisted-state.ts"
Cohesion: 0.15
Nodes (21): SourcingProductInput, SourcingRef, cellText(), normalizeHeader(), parseLinkCell(), parsePriority(), parseSourcingMatrix(), requestKey() (+13 more)

## Knowledge Gaps
- **458 isolated node(s):** `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem` (+453 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `calendar.ts`, `Sponsored Brands Upload - Campaign Data`, `PPC Schedule AI Import`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `sp-api.ts`, `projects.ts`, `page.tsx`, `page-header.tsx`, `skeleton.tsx`, `fba-fee-tracker.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `getStaffDirectory`, `page.tsx`, `fba-fee-tracker-constants.ts`, `nav.ts`, `marketplaces.ts`, `dashboard-access-grid.tsx`, `marketplaces.ts`, `layout.tsx`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page-header.tsx`, `session.ts`, `task-form-dialog.tsx`, `fba-fee-calculator.ts`, `nav.tsx`, `devDependencies`, `CalendarSummary`, `package.json`, `session.ts`, `listing-table.tsx`, `marketplaces.ts`, `partners.ts`, `chart.tsx`?**
  _High betweenness centrality (0.155) - this node is a cross-community bridge._
- **Why does `getSession()` connect `task-form-dialog.tsx` to `PPC Top-Up Automation`, `Auth & Staff Management`, `PPC Schedule AI Import`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `Root Layout`, `sp-api.ts`, `projects.ts`, `projects.ts`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `fba-fee-tracker.ts`, `server.ts`, `permissions.ts`, `getStaffDirectory`, `page.tsx`, `page.tsx`, `layout.tsx`, `listing-score.ts`, `staff-drilldown.tsx`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `page-header.tsx`, `session.ts`, `page.tsx`, `devDependencies`, `price-change-plans.ts`, `restoreMailImpl`, `package.json`, `nav.tsx`, `devDependencies`, `CalendarSummary`, `package.json`, `session.ts`, `listing-table.tsx`, `staff-drilldown.tsx`, `marketplaces.ts`, `partners.ts`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `listing-score.ts` to `PPC Top-Up Automation`, `Auth & Staff Management`, `PPC Schedule AI Import`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `Root Layout`, `sp-api.ts`, `projects.ts`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `getStaffDirectory`, `page.tsx`, `page.tsx`, `layout.tsx`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page.tsx`, `restoreMailImpl`, `nav.tsx`, `CalendarSummary`, `listing-table.tsx`, `staff-drilldown.tsx`, `partners.ts`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **What connects `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY` to the rest of the system?**
  _461 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `PPC Top-Up Automation` be split into smaller, more focused modules?**
  _Cohesion score 0.05232106815711846 - nodes in this community are weakly interconnected._
- **Should `Auth & Staff Management` be split into smaller, more focused modules?**
  _Cohesion score 0.14404223227752638 - nodes in this community are weakly interconnected._
- **Should `Package Dependencies (package.json)` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._