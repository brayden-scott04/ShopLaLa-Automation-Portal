# Graph Report - LaLaGreen-Automation-Portal  (2026-12-23)

## Corpus Check
- 371 files · ~328,339 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 3023 nodes · 10832 edges · 123 communities (99 shown, 24 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 42 edges (avg confidence: 0.55)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `40199763`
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
- client.ts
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
- chart.tsx
- use-persisted-state.ts
- LaLaGreen Automation Portal — Developer Guide
- ppc-marketplace-time.ts
- Auth System
- ppc-top-up-chart.tsx
- sourcing-template.ts
- ppc-daily-cap.ts
- package.json
- sku-grouping.ts
- Navigation & Adding a Page
- page.tsx
- page.tsx
- page.tsx
- page.tsx
- xlsx
- signedFileUrl
- Row
- import-templates.ts
- getMyLandingPath
- format.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 318 edges
2. `createServiceClient()` - 265 edges
3. `useT()` - 190 edges
4. `getSession()` - 183 edges
5. `createClient()` - 105 edges
6. `getT()` - 73 edges
7. `requireItemEdit()` - 73 edges
8. `Button()` - 69 edges
9. `useLocale()` - 60 edges
10. `useCanEdit()` - 58 edges

## Surprising Connections (you probably didn't know these)
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `SortTh()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/trends/trends-view.tsx → lib/utils.ts
- `SortTh()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/trends/trends-view.tsx → lib/utils.ts
- `Delta()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/trends/trends-view.tsx → lib/utils.ts

## Import Cycles
- None detected.

## Communities (123 total, 24 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.07
Nodes (48): GET(), AccessRow(), accessSummary(), EMPTY_ACCESS, ManageUsersPage(), StaffMember, AccessChange, AccessImportDeletion (+40 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.17
Nodes (23): AcosScheduleCard(), statusBadgeClass(), AcosManualTopUp, AcosBandSettings, AcosScheduleRow, getAcosTopupConfig(), requirePageEdit(), requireStaff() (+15 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.14
Nodes (53): AccessResult, addCalendarMember(), addCalendarMembers(), assertAssigneesAllowed(), copyTaskToDates(), createTask(), deleteCalendar(), deleteOccurrences() (+45 more)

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
Cohesion: 0.24
Nodes (8): MasterListSyncPreview, EXPORT_KINDS, ExportKind, NOT_AN_EXPORT, SyncDeletion, SyncInfo, PriceListImportPreview, SourcingImportPreview

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.06
Nodes (28): PriceListPage(), PlaceholderPage(), adsBulkGenerator, advertisements, BASE_PATHS, bulkCampaignUpload, defineNavItem(), fbaFeeTracker (+20 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.13
Nodes (16): AccessibleCalendar, CalendarMember, TaskInput, TaskUpdate, CalendarMemberRole, CalendarRole, FIXED_CALENDAR_COLORS, RepeatFreq (+8 more)

### Community 10 - "utils.ts"
Cohesion: 0.08
Nodes (47): POST(), WorkflowDiagram(), DeleteFileDialog(), TeamEditDialog(), UploadDialog(), EditStepButton(), FileList(), fill() (+39 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.12
Nodes (30): GET(), changeLine(), dayLabel(), NotificationText, timeText(), timeValue(), useDayLabel(), useNotificationText() (+22 more)

### Community 13 - "Root Layout"
Cohesion: 0.14
Nodes (23): BulkDimsResult, bulkUpdateTrueDims(), daysBefore(), DimsInput, DimsJson, DimsValues, FbaFeeOverview, FbaFeeSyncResult (+15 more)

### Community 14 - "Root Redirect Page"
Cohesion: 0.14
Nodes (23): Banded, dimensionalWeightOf(), disposalFromShipping(), expectedDisposalFee(), expectedFbaFee(), FeeInput, fromRows(), incremental() (+15 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.07
Nodes (28): Ads Bulk Generator tables, Calendar recurrence (`/others/calendar`), Central Library (`library_requests`, `library_documents`, storage bucket `library`), Company Inbox blocklist (`mail_blocked_senders`), Database (Supabase), Excel upload templates ("Download template"), Export → edit → import ("Export" buttons), FBA Fee Tracker tables (+20 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.05
Nodes (73): POST(), POST(), inter, metadata, RootLayout(), CORE_VALUES, CoreValue, CoreValues() (+65 more)

### Community 25 - "projects.ts"
Cohesion: 0.09
Nodes (30): GET(), fbaTrueDimsAdapter, LIBRARY_ADAPTERS, listingNotesAdapter, masterListAdapter, CountryChanges, currentSchedule(), ppcDailyCapAdapter (+22 more)

### Community 26 - "page.tsx"
Cohesion: 0.07
Nodes (73): BarLegend(), DayBar(), HourAxis(), Hours(), MinuteRange, UntimedBar(), ZoneSelect(), MiniStat() (+65 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 29 - "client.ts"
Cohesion: 0.10
Nodes (25): SubmitForApprovalProps, UploadDialogProps, uploadToLibrary(), DocumentRow, Me, RequestRow, StartUploadInput, SubmitInput (+17 more)

### Community 41 - "build.ts"
Cohesion: 0.15
Nodes (37): LibraryPage(), ReviewBody(), approveInternal(), approveLibraryRequest(), backupSource(), cancelLibraryRequest(), denyLibraryRequest(), getLibraryMe() (+29 more)

### Community 42 - "projects.ts"
Cohesion: 0.12
Nodes (21): IMAGE_KINDS, POST(), FactoryForm(), emptySupplierFields(), FILE_KINDS, isQuoteStatus(), isWorkbookName(), parseRefs() (+13 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.09
Nodes (60): BulkForm(), LaunchBulkDialog(), LaunchChecklist(), PhaseCard(), Props, LaunchChecklistView(), LaunchTab, average() (+52 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.10
Nodes (32): addInto(), emptyTotals(), FeeBreakdown, FeeBreakdownFamily, FeeBreakdownType, FeeRow, getFeeBreakdown(), getProfitOverview() (+24 more)

### Community 45 - "mail.ts"
Cohesion: 0.09
Nodes (38): GET(), STATUS, blockTargetOf(), cachedRecentEnvelopes(), connectionErrorMessage(), dropPooled(), envelopeSenders(), findSentMailbox() (+30 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.12
Nodes (41): LoginPage(), OrgChartPage(), ACTIVE_STAGES, archiveSourcing(), clip(), deleteQuote(), deleteSupplier(), deleteUnusedPhotos() (+33 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.10
Nodes (30): ExcelBody(), InfoRow(), WorkbookImportSupplier, compareKey(), comparisonGroups(), isHttpUrl(), isMissing(), MergeKey (+22 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.10
Nodes (32): useLibraryPendingCount(), parseCount(), useUnreadCount(), foldKey(), foldListeners, initials(), isActive(), memoryPins (+24 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.11
Nodes (41): addRegionsTo(), addSkus(), addSkusGrouped(), applyMasterListSync(), ColumnDetectSchema, ColumnMapping, deleteSku(), detectColumnHeuristically() (+33 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.10
Nodes (42): BANDS, compareRows(), Filter, imagesMissing(), ListingScoreView(), OPPORTUNITIES, Row, SORT_VALUE (+34 more)

### Community 51 - "server.ts"
Cohesion: 0.13
Nodes (24): IncomingCampaign, POST(), BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow() (+16 more)

### Community 52 - "permissions.ts"
Cohesion: 0.08
Nodes (36): GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout(), SearchTermsLayout() (+28 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.08
Nodes (17): LanguageCard(), PasswordField(), DirectoryEntry, JobRoleEditor(), ChatPanel(), markdownComponents, FileViewer(), Sheet (+9 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.10
Nodes (63): CalendarSidebar(), DayTasksDialog(), DayView(), DeleteScopeDialog(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS (+55 more)

### Community 56 - "session.ts"
Cohesion: 0.18
Nodes (21): AMOUNT_HINTS, analyzeScheduleImport(), ColumnDetectSchema, ColumnMapping, COUNTRY_ALIASES, COUNTRY_HINTS, detectColumnBlocks(), detectColumnsWithAi() (+13 more)

### Community 57 - "page.tsx"
Cohesion: 0.23
Nodes (17): addBlockedSender(), checkAddress(), clipNote(), duplicateError(), listBlockedSenders(), removeBlockedSender(), requireEdit(), requireView() (+9 more)

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.24
Nodes (14): isManualTopUpFuture(), cancelAcosManualTopUp(), createAcosManualTopUp(), listAcosManualTopUps(), requirePageEdit(), requireStaff(), getStaffId(), cancelManualTopUp() (+6 more)

### Community 59 - "page-header.tsx"
Cohesion: 0.05
Nodes (66): FeeBreakdownBody(), money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPE_CURRENCY, SCOPES (+58 more)

### Community 60 - "nav.ts"
Cohesion: 0.15
Nodes (25): DashboardPage(), ManageAccessDialog(), TeamPage(), SkillsOverviewPage(), sendBroadcast(), requireInboxAccess(), requireViewer(), getOrgChart() (+17 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.14
Nodes (25): addPriceListSku(), allRangeSkus(), CostRow, getPriceList(), importPriceList(), listSkuPricePlans(), loadStoredRanges(), MergedRange (+17 more)

### Community 62 - "page.tsx"
Cohesion: 0.12
Nodes (33): addProductPrice(), cleanDetails(), cleanPrice(), deleteProductPrice(), importProductPrices(), listFactories(), listProductPrices(), NUMERIC_DETAILS (+25 more)

### Community 63 - "build.ts"
Cohesion: 0.14
Nodes (25): applyManualStep(), cancelPricePlans(), createBulkPricePlans(), createPricePlan(), listPricePlans(), PricePlan, PriceType, requirePageEdit() (+17 more)

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.14
Nodes (21): DefaultPageCard(), AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts, parseLayout() (+13 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.17
Nodes (20): TYPE_LABEL, SyncNotice(), SubmitForApprovalDialog(), EMPTY_FORM, SHORT_LABEL, AddPriceDialog(), DetailSelect(), formatPercent() (+12 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.11
Nodes (49): SCOPE_OPTIONS, WEEKDAY_FULL, WEEKDAY_SHORT, ACCOUNT_NAMES, Factory, View, Kind, Step (+41 more)

### Community 67 - "layout.tsx"
Cohesion: 0.11
Nodes (29): isoDaysAgo(), pct(), relativeTime(), Row, SearchTermsView(), SourcesTable(), toRow(), checkRange() (+21 more)

### Community 68 - "listing-score.ts"
Cohesion: 0.18
Nodes (30): COUNTRIES, createBrand(), createKeywordTheme(), createVideoAsset(), deleteBrand(), deleteKeywordTheme(), deleteKeywordThemes(), deletePreset() (+22 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.18
Nodes (18): analyzeBulkPriceImport(), ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedPriceImportSheet, detectTargetColumnHeuristically(), extractRowsFromSheet() (+10 more)

### Community 70 - "nav.tsx"
Cohesion: 0.17
Nodes (18): Row, AsinBsrHistory, BsrAlert, BsrSnapshot, BsrSyncRun, daysBefore(), getAsinBsrHistory(), getTrendsOverview() (+10 more)

### Community 71 - "pricing-update.ts"
Cohesion: 0.22
Nodes (16): createGoal(), deleteGoal(), getGoalProgress(), GOAL_SCOPES, GoalProgress, isValidDate(), listGoals(), MetricSumRow (+8 more)

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.12
Nodes (31): PartnerGrid(), PartnersView(), PicNames(), pricesHref(), Row, withField(), AlertDialogDescription(), cleanShortName() (+23 more)

### Community 73 - "task-form-dialog.tsx"
Cohesion: 0.13
Nodes (17): DimsDiff(), dimsText(), Filter, money(), num(), readSyncStarted(), SkuDetail(), SortKey (+9 more)

### Community 74 - "page-header.tsx"
Cohesion: 0.13
Nodes (20): BlockedSendersDialog(), formatDay(), CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, threadKey() (+12 more)

### Community 75 - "session.ts"
Cohesion: 0.17
Nodes (23): changeOwnPassword(), createStaffMember(), DeletionEvent, getDefaultPageSettings(), getDeletionPreview(), landingChoices(), renameStaffMember(), requireAdmin() (+15 more)

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.14
Nodes (24): blockIssues(), BlockSummary, buildCampaigns(), buildName(), Campaign, campaignCountForBlock(), distributeKeywords(), shuffle() (+16 more)

### Community 77 - "page.tsx"
Cohesion: 0.12
Nodes (27): ActivePlan(), ProfitFigures(), ProfitTile(), AddSkuDialog(), DownloadTemplateLink(), ImportPriceListSheet(), showValue(), compute() (+19 more)

### Community 78 - "devDependencies"
Cohesion: 0.13
Nodes (29): distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), AdsBulkGeneratorPage(), Step, Block (+21 more)

### Community 79 - "price-change-plans.ts"
Cohesion: 0.08
Nodes (45): POST(), BrandRow, IncomingCampaign, ResolveErr, resolveMarketplace(), ResolveOk, budgetFor(), POST() (+37 more)

### Community 80 - "fba-fee-calculator.ts"
Cohesion: 0.20
Nodes (11): Avatar(), AVATAR_COLORS, avatarColor(), formatThreadDate(), MessageBody(), recipientsLine(), splitQuoted(), ThreadView() (+3 more)

### Community 81 - "restoreMailImpl"
Cohesion: 0.10
Nodes (37): fetchSkuDetail(), fetchSkuPricing(), requireStaff(), marketplace, MARKETPLACE_CODES, MARKETPLACE_IDS, Region, REGION_HOSTS (+29 more)

### Community 82 - "package.json"
Cohesion: 0.09
Nodes (34): RFC-5322, buildRawMessage(), cachedFetchMessages(), CRLF, encodeHeaderText(), extractText(), fetchMessages(), findImageParts() (+26 more)

### Community 83 - "nav.tsx"
Cohesion: 0.08
Nodes (32): AlertActions(), AlertChange(), AlertHeading(), asImages(), asStrings(), BulletDiff(), imageId(), ImageRow() (+24 more)

### Community 84 - "devDependencies"
Cohesion: 0.19
Nodes (16): daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice(), HistoryTable(), NewBulkPricePlanSheet(), NewPricePlanSheet(), nextStepPrice() (+8 more)

### Community 86 - "CalendarSummary"
Cohesion: 0.10
Nodes (60): HistoryList(), LevelBadge(), NewBadge(), skillHref(), skillText(), CoverageBar(), PersonChip(), SkillDetailView() (+52 more)

### Community 87 - "canManageProfiles"
Cohesion: 0.22
Nodes (15): dedupeAddresses(), parseAddressList(), sendMailReplyImpl(), sendTitanEmail(), sendYahooEmail(), ALLOWED_STYLE_PROPS, ALLOWED_TAGS, decodeEntities() (+7 more)

### Community 88 - "package.json"
Cohesion: 0.09
Nodes (25): MarketplaceOptions(), PlanSyncSheet(), formatPrice(), MasterListPage(), matchesRegion(), PullFromAmazonSheet(), PullResult, RegionFilter (+17 more)

### Community 89 - "session.ts"
Cohesion: 0.39
Nodes (6): sendAiChatMessage(), ChatMessage, generateAssistantReply(), chatToolDefinitions, runChatTool(), SUBGROUP_LABELS

### Community 91 - "listing-table.tsx"
Cohesion: 0.13
Nodes (26): FeedbackPage(), FeedbackRow(), FeedbackWidget(), listeners, readHidden(), subscribe(), writeHidden(), addFeedbackNote() (+18 more)

### Community 92 - "shared.tsx"
Cohesion: 0.17
Nodes (18): formatWhen(), parseMoney(), PlansMini(), PriceListDetail(), RangeEditor(), FlexibilityHint(), ActivePlanRef, fixedCost (+10 more)

### Community 93 - "staff-drilldown.tsx"
Cohesion: 0.05
Nodes (80): AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip() (+72 more)

### Community 94 - "import-templates.ts"
Cohesion: 0.21
Nodes (15): bulkImportListingNotes(), BulkNotesResult, getListingDetail(), getListingScoreOverview(), ListingNotesInput, NOTE_COLUMN_LABELS, NoteColumn, noteColumnFor() (+7 more)

### Community 95 - "price-list-import.tsx"
Cohesion: 0.17
Nodes (15): GET(), workflowAccess(), GET(), sourcingAccess(), GET(), GET(), PortalLayout(), DashboardLink() (+7 more)

### Community 96 - "marketplaces.ts"
Cohesion: 0.19
Nodes (16): GET(), LiveProjectionCard(), ManualSlotPicker(), nextUpcomingSlot(), relativeDayLabel(), computeProjectedRows(), computeRunningTotals(), nextSlotSgt() (+8 more)

### Community 97 - "partners.ts"
Cohesion: 0.13
Nodes (17): CategoryPill(), DATE_TIME, FeedbackList(), StatusFilter, FIXED_PAGES, PAGES, usePageLabel(), AlertDialog() (+9 more)

### Community 98 - "trends-view.tsx"
Cohesion: 0.13
Nodes (26): FactoryDialog(), QuoteDialog(), QuoteForm(), WIDE_FIELDS, Column, FactoryCard(), importedSpan(), ProductDetail() (+18 more)

### Community 99 - "permissions.ts"
Cohesion: 0.10
Nodes (24): AlertRankCell(), AsinDetail(), buildRows(), CategoryRank, Delta(), Filter, KIND_SEVERITY, rankText() (+16 more)

### Community 100 - "task-form-dialog.tsx"
Cohesion: 0.16
Nodes (8): CellValue, ChangeSetBuilder, field(), RowChange, RowIssue, sameValue(), toCell(), toFields()

### Community 101 - "chart.tsx"
Cohesion: 0.22
Nodes (7): BroadcastButton(), BroadcastCandidate, PriorityChip(), UpcomingEvent, UpcomingTask, calendar, tasks

### Community 102 - "chart.tsx"
Cohesion: 0.33
Nodes (10): wrapToDay(), browserZone(), DayRow(), WorkScheduleCard(), Switch(), dayMinutes(), defaultSchedule(), isOvernight() (+2 more)

### Community 103 - "use-persisted-state.ts"
Cohesion: 0.22
Nodes (14): SourcingProductInput, SourcingRef, cellText(), ID_ALIASES, linkCells(), normalizeHeader(), parseLinkCell(), parsePriority() (+6 more)

### Community 104 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.18
Nodes (10): Architecture, Default page (`staff.default_page`), graphify, Internationalization (English / 中文), Key Conventions, Key File Reference, LaLaGreen Automation Portal — Developer Guide, Page Header Component (+2 more)

### Community 105 - "ppc-marketplace-time.ts"
Cohesion: 0.21
Nodes (13): LocalSlot(), localZoneAbbr(), MarketplaceClock(), PpcTopUpPage(), toNumericAmount(), dayShiftLabel(), LocalSlotTime, MARKETPLACE_TIMEZONES (+5 more)

### Community 106 - "Auth System"
Cohesion: 0.22
Nodes (9): Adding a new staff member, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Auth System, Environment variables, How it works, Login flow, Page access levels (view-only vs edit), Public routes (no auth required) (+1 more)

### Community 107 - "ppc-top-up-chart.tsx"
Cohesion: 0.33
Nodes (11): cellText(), ImportColumn, normalize(), Parsed, parseFlexibility(), parseMoney(), parsePcs(), parsePriceListMatrix() (+3 more)

### Community 108 - "sourcing-template.ts"
Cohesion: 0.29
Nodes (13): SOURCING_IMPORT_COLUMNS, addExampleSheet(), addInstructionsSheet(), buildSourcingTemplate(), EXAMPLE_ROWS, EXPORT_COLUMNS, EXPORT_RULES, fill() (+5 more)

### Community 109 - "ppc-daily-cap.ts"
Cohesion: 0.23
Nodes (14): PpcTopUpCharts(), CountryConfig, fetchAllScheduleRows(), findIncompleteCountries(), getDailyCapConfig(), requirePageEdit(), requireStaff(), ScheduleRow (+6 more)

### Community 110 - "package.json"
Cohesion: 0.27
Nodes (8): GET(), FLEXIBILITY_HELP, IMPORT_COLUMNS, buildPriceListTemplate(), EXPORT_RULES, FLEX_FILL, READ_ONLY_COLUMNS, RULES

### Community 111 - "sku-grouping.ts"
Cohesion: 0.39
Nodes (8): daysBefore(), formatDay(), Period, PERIODS, PriceHistoryPanel(), rangeLine(), getSkuPriceHistory(), pct()

### Community 112 - "Navigation & Adding a Page"
Cohesion: 0.50
Nodes (4): Adding a Layer-1 group, Adding a page to an existing group, Adding an API route, Navigation & Adding a Page

### Community 113 - "page.tsx"
Cohesion: 0.28
Nodes (9): fileNames(), getSourcingProduct(), listSourcingProducts(), loadProduct(), requireView(), toQuote(), toSummary(), toSupplier() (+1 more)

### Community 114 - "page.tsx"
Cohesion: 0.32
Nodes (7): FeeAlert, ALERT_CAUSES, ALERT_KIND_LABELS, ALERT_KINDS, AlertCause, AlertKind, AlertStatus

### Community 115 - "page.tsx"
Cohesion: 0.43
Nodes (7): buildRows(), FbaFeeTrackerView(), pct(), relativeTime(), TierBadge(), tierLabel(), normalizeAmazonTier()

### Community 116 - "page.tsx"
Cohesion: 0.47
Nodes (4): InsertionPlan, naturalCompare(), planInsertions(), skuPrefix()

### Community 117 - "xlsx"
Cohesion: 0.40
Nodes (5): SpreadsheetView(), pasteToFile(), ReadSheet, readWorkbook(), xlsx

### Community 118 - "signedFileUrl"
Cohesion: 0.60
Nodes (3): GET(), GET(), signedFileUrl()

### Community 119 - "Row"
Cohesion: 0.40
Nodes (5): Row, FeeSnapshot, TrueDims, DisposalResult, FeeResult

### Community 120 - "import-templates.ts"
Cohesion: 0.15
Nodes (18): addExportMarker(), ExportMarker, Cell, ENTRIES, addExampleSheet(), addInstructionsSheet(), buildImportTemplate(), fill() (+10 more)

### Community 128 - "format.ts"
Cohesion: 0.06
Nodes (65): DeleteEventTransfers(), LEVEL_CLASS, StaffAccessImportDialog(), EventLine(), StepEditor(), StepRow(), ChangePreview(), IssueLine() (+57 more)

## Knowledge Gaps
- **513 isolated node(s):** `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem` (+508 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `calendar.ts`, `format.ts`, `Sponsored Brands Upload - Campaign Data`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `sp-api.ts`, `page.tsx`, `tabs.tsx`, `skeleton.tsx`, `fba-fee-tracker.ts`, `fba-fee-calculator.ts`, `fba-fee-calculator.ts`, `getStaffDirectory`, `dashboard-access-grid.tsx`, `marketplaces.ts`, `alert-change.tsx`, `layout.tsx`, `listing-score.ts`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page-header.tsx`, `page.tsx`, `fba-fee-calculator.ts`, `nav.tsx`, `CalendarSummary`, `package.json`, `listing-table.tsx`, `shared.tsx`, `staff-drilldown.tsx`, `partners.ts`, `trends-view.tsx`, `permissions.ts`, `chart.tsx`, `chart.tsx`, `sku-grouping.ts`, `page.tsx`?**
  _High betweenness centrality (0.162) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `listing-score.ts` to `calendar.ts`, `format.ts`, `Auth & Staff Management`, `PPC Top-Up Automation`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `Root Layout`, `sp-api.ts`, `projects.ts`, `page.tsx`, `build.ts`, `projects.ts`, `tabs.tsx`, `mail.ts`, `buildVideoBulk.ts`, `fba-fee-tracker.ts`, `product-block.tsx`, `getStaffDirectory`, `page.tsx`, `fba-fee-tracker-constants.ts`, `nav.ts`, `marketplaces.ts`, `page.tsx`, `build.ts`, `layout.tsx`, `nav.tsx`, `pricing-update.ts`, `fba-fee-tracker-view.tsx`, `session.ts`, `devDependencies`, `CalendarSummary`, `listing-table.tsx`, `staff-drilldown.tsx`, `import-templates.ts`, `price-list-import.tsx`, `partners.ts`, `trends-view.tsx`, `ppc-daily-cap.ts`, `page.tsx`, `signedFileUrl`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Why does `getSession()` connect `nav.ts` to `calendar.ts`, `PPC Top-Up Automation`, `Auth & Staff Management`, `PPC Schedule AI Import`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `Root Layout`, `sp-api.ts`, `projects.ts`, `page.tsx`, `build.ts`, `tabs.tsx`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `product-block.tsx`, `server.ts`, `permissions.ts`, `getStaffDirectory`, `session.ts`, `page.tsx`, `fba-fee-tracker-constants.ts`, `marketplaces.ts`, `page.tsx`, `build.ts`, `layout.tsx`, `listing-score.ts`, `staff-drilldown.tsx`, `nav.tsx`, `pricing-update.ts`, `fba-fee-tracker-view.tsx`, `page-header.tsx`, `session.ts`, `devDependencies`, `price-change-plans.ts`, `restoreMailImpl`, `package.json`, `CalendarSummary`, `canManageProfiles`, `session.ts`, `listing-table.tsx`, `staff-drilldown.tsx`, `import-templates.ts`, `price-list-import.tsx`, `marketplaces.ts`, `partners.ts`, `chart.tsx`, `ppc-daily-cap.ts`, `package.json`, `page.tsx`, `signedFileUrl`, `getMyLandingPath`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **What connects `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY` to the rest of the system?**
  _516 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `calendar.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0734006734006734 - nodes in this community are weakly interconnected._
- **Should `Auth & Staff Management` be split into smaller, more focused modules?**
  _Cohesion score 0.13696715583508037 - nodes in this community are weakly interconnected._
- **Should `Package Dependencies (package.json)` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._