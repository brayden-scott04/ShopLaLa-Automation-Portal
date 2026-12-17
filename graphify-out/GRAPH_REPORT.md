# Graph Report - LaLaGreen-Automation-Portal  (2026-12-14)

## Corpus Check
- 329 files · ~286,680 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2690 nodes · 9367 edges · 129 communities (105 shown, 24 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 32 edges (avg confidence: 0.54)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a45301d5`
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
- nav.tsx
- sourcing-template.ts
- layout.tsx
- core-values.tsx
- sku-grouping.ts
- Navigation & Adding a Page
- service.ts
- skill-progress.tsx
- org-chart.ts
- profit-goals.ts
- skill-detail-view.tsx
- workflow-dialogs.tsx
- listing-score-view.tsx
- import-templates.ts
- devDependencies
- getSession
- ppc-daily-cap-constants.ts
- session.ts
- package.json
- ppc-marketplace-time.ts
- marketplaces.ts
- format.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 297 edges
2. `createServiceClient()` - 227 edges
3. `getSession()` - 170 edges
4. `useT()` - 152 edges
5. `createClient()` - 103 edges
6. `requireItemEdit()` - 71 edges
7. `Button()` - 62 edges
8. `useCanEdit()` - 58 edges
9. `getT()` - 56 edges
10. `assertItemAccess()` - 56 edges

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

## Communities (129 total, 24 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.16
Nodes (20): buildRows(), DimsDiff(), dimsText(), FbaFeeTrackerView(), Filter, money(), num(), pct() (+12 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.17
Nodes (28): AcosScheduleCard(), isManualTopUpFuture(), LiveProjectionCard(), LocalSlot(), localZoneAbbr(), MarketplaceClock(), nextUpcomingSlot(), PpcTopUpPage() (+20 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.14
Nodes (52): AccessResult, addCalendarMember(), addCalendarMembers(), assertAssigneesAllowed(), copyTaskToDates(), createTask(), deleteCalendar(), deleteOccurrences() (+44 more)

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
Cohesion: 0.14
Nodes (17): MarketplaceOptions(), formatPrice(), MasterListPage(), matchesRegion(), PullFromAmazonSheet(), PullResult, RegionFilter, SkuDetailDialog() (+9 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.06
Nodes (28): PriceListPage(), PlaceholderPage(), adsBulkGenerator, advertisements, BASE_PATHS, bulkCampaignUpload, defineNavItem(), fbaFeeTracker (+20 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.25
Nodes (19): compareProfileTasks(), NewTeamDialog(), PersonChip(), StaffProfileView(), TaskPriorityPill(), addFunctionalManager(), addTeamMember(), createTeam() (+11 more)

### Community 10 - "utils.ts"
Cohesion: 0.09
Nodes (40): WorkflowDiagram(), FileList(), fill(), Segmented(), SopDialog(), StepPanel(), UploadTarget, WorkflowView() (+32 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.14
Nodes (26): changeLine(), dayLabel(), NotificationText, timeText(), timeValue(), useDayLabel(), useNotificationText(), useRelativeTime() (+18 more)

### Community 13 - "Root Layout"
Cohesion: 0.14
Nodes (25): Row, BulkDimsResult, bulkUpdateTrueDims(), daysBefore(), DimsInput, DimsJson, FbaFeeOverview, FeeAlert (+17 more)

### Community 14 - "Root Redirect Page"
Cohesion: 0.16
Nodes (17): Banded, expectedFbaFee(), FeeInput, fromRows(), incremental(), IncrementalRate, priceBandOf(), RateTables (+9 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.08
Nodes (26): Ads Bulk Generator tables, Calendar recurrence (`/others/calendar`), Company Inbox blocklist (`mail_blocked_senders`), Database (Supabase), Excel upload templates ("Download template"), FBA Fee Tracker tables, Feedback (`feedback`, `feedback_events`), Launch Checklist (`launch_products`, `launch_steps`) (+18 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.06
Nodes (51): AccessRow(), OrgChartPage(), LanguageCard(), PasswordField(), SettingsPage(), JobRoleEditor(), StepEditor(), LoginForm() (+43 more)

### Community 25 - "projects.ts"
Cohesion: 0.13
Nodes (16): AccessibleCalendar, CalendarMember, CalendarSummary, TaskInput, TaskUpdate, CalendarMemberRole, CalendarRole, FIXED_CALENDAR_COLORS (+8 more)

### Community 26 - "page.tsx"
Cohesion: 0.07
Nodes (77): BarLegend(), DayBar(), HourAxis(), Hours(), MinuteRange, wrapToDay(), ZoneSelect(), MiniStat() (+69 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 41 - "build.ts"
Cohesion: 0.13
Nodes (20): inter, metadata, RootLayout(), CORE_VALUES, CoreValue, CoreValues(), I18nProvider(), en (+12 more)

### Community 42 - "projects.ts"
Cohesion: 0.24
Nodes (12): GET(), workflowAccess(), GET(), POST(), sourcingAccess(), GET(), isValidScope(), getMyPermissions (+4 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.13
Nodes (35): EventLine(), BulkForm(), LaunchBulkDialog(), LaunchChecklist(), PhaseCard(), Props, StepRow(), LaunchChecklistView() (+27 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.10
Nodes (32): addInto(), emptyTotals(), FeeBreakdown, FeeBreakdownFamily, FeeBreakdownType, FeeRow, getFeeBreakdown(), getProfitOverview() (+24 more)

### Community 45 - "mail.ts"
Cohesion: 0.09
Nodes (38): GET(), STATUS, blockTargetOf(), cachedRecentEnvelopes(), connectionErrorMessage(), dropPooled(), envelopeSenders(), findSentMailbox() (+30 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.12
Nodes (44): LoginPage(), archiveSourcing(), clip(), deleteQuote(), deleteSupplier(), deleteUnusedPhotos(), fileNames(), getSourcingProduct() (+36 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.12
Nodes (28): ExcelBody(), InfoRow(), ProductDetail(), compareKey(), comparisonGroups(), isHttpUrl(), isMissing(), MergeKey (+20 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.12
Nodes (26): foldKey(), foldListeners, initials(), isActive(), memoryPins, NavGroupSection(), NavLeaf(), parseFolds() (+18 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.14
Nodes (31): RegionPicker(), RegionTag(), addRegionsTo(), addSkus(), addSkusGrouped(), ColumnDetectSchema, ColumnMapping, deleteSku() (+23 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.14
Nodes (26): imagesMissing(), ListingCard(), LengthBar(), ListingSheet(), Align, BulletRatio(), Count(), ListingTable() (+18 more)

### Community 51 - "server.ts"
Cohesion: 0.13
Nodes (24): IncomingCampaign, POST(), BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow() (+16 more)

### Community 52 - "permissions.ts"
Cohesion: 0.08
Nodes (33): GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout(), SearchTermsLayout() (+25 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.11
Nodes (8): DirectoryEntry, ChatPanel(), markdownComponents, ItemAccessContext, ViewOnlyBadge(), PageGuideButton(), PageHeader(), Skeleton()

### Community 54 - "getStaffDirectory"
Cohesion: 0.11
Nodes (60): DayTasksDialog(), DayView(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS, formatDate(), Result (+52 more)

### Community 56 - "session.ts"
Cohesion: 0.12
Nodes (31): ProductForm(), asinsFor(), bulkSaveLaunchSteps(), clip(), createLaunchProduct(), duplicateSku(), factoryPics(), LaunchBulkAction (+23 more)

### Community 57 - "page.tsx"
Cohesion: 0.23
Nodes (17): addBlockedSender(), checkAddress(), clipNote(), duplicateError(), listBlockedSenders(), removeBlockedSender(), requireEdit(), requireView() (+9 more)

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.39
Nodes (7): daysBefore(), formatDay(), Period, PERIODS, PriceHistoryPanel(), rangeLine(), PriceHistory

### Community 59 - "page-header.tsx"
Cohesion: 0.09
Nodes (30): Option, SearchableSelect(), CalendarSidebar(), AddPriceDialog(), ImportRequestsSheet(), IssueList(), AlertDialogMedia(), AlertDialogOverlay() (+22 more)

### Community 60 - "nav.ts"
Cohesion: 0.11
Nodes (26): AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip() (+18 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.12
Nodes (37): ActivePlan(), formatWhen(), parseMoney(), PlansMini(), PriceListDetail(), ProfitFigures(), ProfitTile(), RangeEditor() (+29 more)

### Community 62 - "page.tsx"
Cohesion: 0.12
Nodes (33): addProductPrice(), cleanDetails(), cleanPrice(), deleteProductPrice(), getPriceForSku(), importProductPrices(), listFactories(), listProductPrices() (+25 more)

### Community 63 - "build.ts"
Cohesion: 0.07
Nodes (38): FeeBreakdownBody(), money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPE_CURRENCY, SCOPES (+30 more)

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.13
Nodes (23): accessSummary(), ManageUsersPage(), DefaultPageCard(), AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners (+15 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.08
Nodes (53): ActionResult, BrandLibraryItem, BrandLibrarySection(), Step, Block, BlockMode, ProductBlock(), todayIso() (+45 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.13
Nodes (36): DeleteScopeDialog(), SCOPE_OPTIONS, NameCalendarDialog(), WEEKDAY_FULL, WEEKDAY_SHORT, ACCOUNT_NAMES, Factory, PingButton() (+28 more)

### Community 67 - "layout.tsx"
Cohesion: 0.11
Nodes (29): isoDaysAgo(), pct(), relativeTime(), Row, SearchTermsView(), SourcesTable(), toRow(), checkRange() (+21 more)

### Community 68 - "listing-score.ts"
Cohesion: 0.20
Nodes (23): sendBroadcast(), CampaignProduct, createBrand(), createKeywordTheme(), createVideoAsset(), deleteBrand(), deleteKeywordTheme(), deleteKeywordThemes() (+15 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.16
Nodes (19): analyzeBulkPriceImport(), ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedPriceImportSheet, detectTargetColumnHeuristically(), extractRowsFromSheet() (+11 more)

### Community 70 - "nav.tsx"
Cohesion: 0.13
Nodes (23): Row, AsinBsrHistory, BsrAlert, BsrSnapshot, BsrSyncRun, daysBefore(), getAsinBsrHistory(), getTrendsOverview() (+15 more)

### Community 71 - "pricing-update.ts"
Cohesion: 0.11
Nodes (22): IMAGE_KINDS, POST(), FactoryForm(), emptySupplierFields(), FILE_KINDS, isQuoteStatus(), isWorkbookName(), parseRefs() (+14 more)

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.12
Nodes (28): PartnerGrid(), PartnersView(), pricesHref(), Row, withField(), cleanShortName(), createPartner(), deletePartner() (+20 more)

### Community 73 - "task-form-dialog.tsx"
Cohesion: 0.17
Nodes (27): addTaskUpdate(), AssigneeDiff, AssigneeRow, assigneesFor(), createTrackedTask(), deleteTrackedTask(), editTaskUpdate(), insertUpdate() (+19 more)

### Community 74 - "page-header.tsx"
Cohesion: 0.13
Nodes (20): BlockedSendersDialog(), formatDay(), CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, threadKey() (+12 more)

### Community 75 - "session.ts"
Cohesion: 0.16
Nodes (26): changeOwnPassword(), createStaffMember(), deleteStaffMember(), getDefaultPageSettings(), landingChoices(), listStaff(), renameStaffMember(), requireAdmin() (+18 more)

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.10
Nodes (37): distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), newBlock(), blockIssues(), BlockSummary (+29 more)

### Community 77 - "page.tsx"
Cohesion: 0.14
Nodes (26): addPriceListSku(), CostRow, getPriceList(), getSkuPriceHistory(), importPriceList(), listSkuPricePlans(), loadStoredRanges(), MergedRange (+18 more)

### Community 78 - "devDependencies"
Cohesion: 0.52
Nodes (6): POST(), toLocale(), setLocaleCookie(), landingPathFor(), setSessionCookie(), signSession()

### Community 79 - "price-change-plans.ts"
Cohesion: 0.13
Nodes (28): budgetFor(), POST(), AD_GROUP_MEDIA, AD_MEDIA, AdsCountry, adsHeaders(), adsPost(), AdsProfile (+20 more)

### Community 80 - "fba-fee-calculator.ts"
Cohesion: 0.20
Nodes (11): Avatar(), AVATAR_COLORS, avatarColor(), formatThreadDate(), MessageBody(), recipientsLine(), splitQuoted(), ThreadView() (+3 more)

### Community 81 - "restoreMailImpl"
Cohesion: 0.12
Nodes (32): fetchSkuDetail(), fetchSkuPricing(), requireStaff(), marketplace, asNumber(), callSpApi(), callSpApiJson(), chunk() (+24 more)

### Community 82 - "package.json"
Cohesion: 0.09
Nodes (34): RFC-5322, buildRawMessage(), cachedFetchMessages(), CRLF, encodeHeaderText(), extractText(), fetchMessages(), findImageParts() (+26 more)

### Community 83 - "nav.tsx"
Cohesion: 0.09
Nodes (31): AlertActions(), AlertChange(), AlertHeading(), asImages(), asStrings(), BulletDiff(), imageId(), ImageRow() (+23 more)

### Community 84 - "devDependencies"
Cohesion: 0.19
Nodes (11): SkillsOverviewPage(), StaffDrilldown(), Tab, getPageGuide(), normalizePath(), PageGuide, Result, savePageGuide() (+3 more)

### Community 86 - "CalendarSummary"
Cohesion: 0.15
Nodes (32): LevelBadge(), NewBadge(), Flag(), Period, LevelFilter, SummaryTile(), SegmentedControl(), clearStaffSkill() (+24 more)

### Community 87 - "canManageProfiles"
Cohesion: 0.22
Nodes (15): dedupeAddresses(), parseAddressList(), sendMailReplyImpl(), sendTitanEmail(), sendYahooEmail(), ALLOWED_STYLE_PROPS, ALLOWED_TAGS, decodeEntities() (+7 more)

### Community 88 - "package.json"
Cohesion: 0.19
Nodes (16): daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice(), HistoryTable(), NewBulkPricePlanSheet(), NewPricePlanSheet(), nextStepPrice() (+8 more)

### Community 89 - "session.ts"
Cohesion: 0.39
Nodes (6): sendAiChatMessage(), ChatMessage, generateAssistantReply(), chatToolDefinitions, runChatTool(), SUBGROUP_LABELS

### Community 91 - "listing-table.tsx"
Cohesion: 0.11
Nodes (33): FeedbackPage(), CategoryPill(), DATE_TIME, FeedbackList(), FeedbackRow(), StatusFilter, FeedbackWidget(), listeners (+25 more)

### Community 92 - "shared.tsx"
Cohesion: 0.24
Nodes (8): ProductDialog(), ConfirmDialog(), fileUrl(), SourcingImg(), SourcingView(), deleteSourcingProduct(), sourcing, SourcingView

### Community 93 - "staff-drilldown.tsx"
Cohesion: 0.17
Nodes (17): POST(), BrandRow, IncomingCampaign, ResolveErr, resolveMarketplace(), ResolveOk, BaseCampaignInput, budgetFor() (+9 more)

### Community 94 - "import-templates.ts"
Cohesion: 0.15
Nodes (23): Row, ListingTableRow, bulkImportListingNotes(), BulkNotesResult, getListingScoreOverview(), ListingNotesInput, ListingScoreOverview, NOTE_COLUMN_LABELS (+15 more)

### Community 95 - "price-list-import.tsx"
Cohesion: 0.14
Nodes (17): GET(), AddSkuDialog(), DownloadTemplateLink(), EMPTY_FORM, FlexibilityHint(), ImportPriceListSheet(), SHORT_LABEL, showValue() (+9 more)

### Community 96 - "marketplaces.ts"
Cohesion: 0.29
Nodes (12): cellText(), ImportColumn, normalize(), Parsed, parseFlexibility(), parseMoney(), parsePcs(), parsePriceListMatrix() (+4 more)

### Community 97 - "partners.ts"
Cohesion: 0.28
Nodes (14): AdsBulkGeneratorPage(), createBrandLogo(), createStoreUrl(), deleteBrandLogo(), deletePdpPreset(), deleteStoreUrl(), listBrandLogos(), listPdpPresets() (+6 more)

### Community 98 - "trends-view.tsx"
Cohesion: 0.15
Nodes (21): FactoryDialog(), QuoteDialog(), QuoteForm(), WIDE_FIELDS, ExcelViewer(), Column, FactoryCard(), importedSpan() (+13 more)

### Community 100 - "task-form-dialog.tsx"
Cohesion: 0.12
Nodes (20): EMPTY_ACCESS, StaffMember, PortalLayout(), DashboardLink(), Sidebar(), Topbar(), ACCESS_LEVELS, AccessLevel (+12 more)

### Community 101 - "chart.tsx"
Cohesion: 0.21
Nodes (12): ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartTooltipContent(), getPayloadConfigFromPayload(), INITIAL_DIMENSION (+4 more)

### Community 102 - "getMailImage"
Cohesion: 0.16
Nodes (11): DashboardPage(), ManageAccessDialog(), TeamPage(), BroadcastButton(), BroadcastCandidate, PriorityChip(), UpcomingEvent, UpcomingTask (+3 more)

### Community 103 - "use-persisted-state.ts"
Cohesion: 0.24
Nodes (13): SourcingProductInput, SourcingRef, cellText(), normalizeHeader(), parseLinkCell(), parsePriority(), parseSourcingMatrix(), requestKey() (+5 more)

### Community 104 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.18
Nodes (10): Architecture, Default page (`staff.default_page`), graphify, Internationalization (English / 中文), Key Conventions, Key File Reference, LaLaGreen Automation Portal — Developer Guide, Page Header Component (+2 more)

### Community 105 - "price-change-plans.ts"
Cohesion: 0.27
Nodes (12): applyManualStep(), cancelPricePlans(), createBulkPricePlans(), createPricePlan(), listPricePlans(), PricePlan, PriceType, requirePageEdit() (+4 more)

### Community 106 - "Auth System"
Cohesion: 0.22
Nodes (9): Adding a new staff member, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Auth System, Environment variables, How it works, Login flow, Page access levels (view-only vs edit), Public routes (no auth required) (+1 more)

### Community 107 - "nav.tsx"
Cohesion: 0.18
Nodes (19): PpcTopUpCharts(), CountryConfig, fetchAllScheduleRows(), findIncompleteCountries(), getDailyCapConfig(), getStaffId(), requirePageEdit(), requireStaff() (+11 more)

### Community 108 - "sourcing-template.ts"
Cohesion: 0.35
Nodes (9): GET(), SOURCING_IMPORT_COLUMNS, buildSourcingTemplate(), EXAMPLE_ROWS, fill(), headerLabel(), PRIORITY_HELP, RULES (+1 more)

### Community 109 - "layout.tsx"
Cohesion: 0.43
Nodes (6): listeners, memory, readRaw(), subscribe(), usePersistedState(), writeRaw()

### Community 110 - "core-values.tsx"
Cohesion: 0.18
Nodes (21): AMOUNT_HINTS, analyzeScheduleImport(), ColumnDetectSchema, ColumnMapping, COUNTRY_ALIASES, COUNTRY_HINTS, detectColumnBlocks(), detectColumnsWithAi() (+13 more)

### Community 111 - "sku-grouping.ts"
Cohesion: 0.47
Nodes (4): InsertionPlan, naturalCompare(), planInsertions(), skuPrefix()

### Community 112 - "Navigation & Adding a Page"
Cohesion: 0.50
Nodes (4): Adding a Layer-1 group, Adding a page to an existing group, Adding an API route, Navigation & Adding a Page

### Community 113 - "service.ts"
Cohesion: 0.23
Nodes (17): AcosManualTopUp, createAcosManualTopUp(), listAcosManualTopUps(), requirePageEdit(), requireStaff(), AcosBandSettings, AcosScheduleRow, getAcosTopupConfig() (+9 more)

### Community 114 - "skill-progress.tsx"
Cohesion: 0.18
Nodes (17): LEVEL_COLOR, SkillProgress(), Coverage, dayOf(), GapSkill, gapSkills(), isDecline(), isImprovement() (+9 more)

### Community 115 - "org-chart.ts"
Cohesion: 0.32
Nodes (18): cleanText(), deleteOrgDepartment(), deleteOrgNode(), deleteOrgPerson(), moveOrgDepartment(), moveOrgNode(), personError(), requireEditor() (+10 more)

### Community 116 - "profit-goals.ts"
Cohesion: 0.22
Nodes (16): createGoal(), deleteGoal(), getGoalProgress(), GOAL_SCOPES, GoalProgress, isValidDate(), listGoals(), MetricSumRow (+8 more)

### Community 117 - "skill-detail-view.tsx"
Cohesion: 0.26
Nodes (13): HistoryList(), skillHref(), skillText(), CoverageBar(), PersonChip(), SkillDetailView(), SkillsMatrix(), SkillsOverview() (+5 more)

### Community 118 - "workflow-dialogs.tsx"
Cohesion: 0.13
Nodes (16): DeleteFileDialog(), fromForm(), LANG_KEYS, Save, SaveFooter(), Section, STEP_FIELDS, StepEditDialog() (+8 more)

### Community 119 - "listing-score-view.tsx"
Cohesion: 0.19
Nodes (10): BANDS, compareRows(), Filter, ListingScoreView(), OPPORTUNITIES, SORT_VALUE, ViewMode, BulkNotesDialog() (+2 more)

### Community 120 - "import-templates.ts"
Cohesion: 0.24
Nodes (10): buildImportTemplate(), fill(), requiredLabel(), styleHeader(), TemplateColumn, TemplateSpec, ENTRIES, IMPORT_TEMPLATE_KINDS (+2 more)

### Community 121 - "devDependencies"
Cohesion: 0.15
Nodes (13): devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, tsx, @types/bcryptjs, @types/mailparser (+5 more)

### Community 122 - "getSession"
Cohesion: 0.36
Nodes (10): GET(), requireInboxAccess(), countUnread(), getUnreadNotificationCount(), listNotifications(), markAllNotificationsRead(), markNotificationRead(), Row (+2 more)

### Community 123 - "ppc-daily-cap-constants.ts"
Cohesion: 0.33
Nodes (8): GET(), computeRunningTotals(), orderedSlots(), orderedSlotsWithDates(), buildDailyCapExport(), CHANGE_FILL, DailyCapExportRow, to12Hour()

### Community 124 - "session.ts"
Cohesion: 0.31
Nodes (7): POST(), clearSessionCookie(), getSecretKey(), SessionPayload, verifySessionToken(), config, proxy()

### Community 125 - "package.json"
Cohesion: 0.22
Nodes (8): name, private, scripts, build, dev, lint, start, version

### Community 126 - "ppc-marketplace-time.ts"
Cohesion: 0.36
Nodes (7): LocalSlotTime, MARKETPLACE_TIMEZONES, marketplaceTimeZone(), partsFormatter(), partsFormatters, sgtSlotToLocal(), zoneAbbreviation()

### Community 127 - "marketplaces.ts"
Cohesion: 0.29
Nodes (5): MARKETPLACE_CODES, MARKETPLACE_IDS, Region, REGION_HOSTS, REGION_LABELS

### Community 128 - "format.ts"
Cohesion: 0.47
Nodes (3): Locale, LOCALE_LABELS, LOCALE_TAGS

## Knowledge Gaps
- **468 isolated node(s):** `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem` (+463 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `calendar.ts`, `Sponsored Brands Upload - Campaign Data`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `sp-api.ts`, `page.tsx`, `tabs.tsx`, `skeleton.tsx`, `fba-fee-tracker.ts`, `fba-fee-calculator.ts`, `fba-fee-calculator.ts`, `getStaffDirectory`, `fba-fee-tracker-constants.ts`, `nav.ts`, `marketplaces.ts`, `build.ts`, `dashboard-access-grid.tsx`, `marketplaces.ts`, `alert-change.tsx`, `layout.tsx`, `fba-fee-tracker-view.tsx`, `page-header.tsx`, `task-form-dialog.tsx`, `fba-fee-calculator.ts`, `nav.tsx`, `CalendarSummary`, `listing-table.tsx`, `shared.tsx`, `price-list-import.tsx`, `trends-view.tsx`, `task-form-dialog.tsx`, `chart.tsx`, `getMailImage`, `skill-detail-view.tsx`, `listing-score-view.tsx`?**
  _High betweenness centrality (0.130) - this node is a cross-community bridge._
- **Why does `getSession()` connect `getSession` to `Auth & Staff Management`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `Root Layout`, `sp-api.ts`, `page.tsx`, `projects.ts`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `product-block.tsx`, `server.ts`, `permissions.ts`, `getStaffDirectory`, `session.ts`, `page.tsx`, `page.tsx`, `marketplaces.ts`, `layout.tsx`, `listing-score.ts`, `staff-drilldown.tsx`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page-header.tsx`, `session.ts`, `page.tsx`, `price-change-plans.ts`, `restoreMailImpl`, `package.json`, `devDependencies`, `CalendarSummary`, `canManageProfiles`, `session.ts`, `listing-table.tsx`, `staff-drilldown.tsx`, `import-templates.ts`, `price-list-import.tsx`, `partners.ts`, `permissions.ts`, `task-form-dialog.tsx`, `getMailImage`, `price-change-plans.ts`, `nav.tsx`, `sourcing-template.ts`, `core-values.tsx`, `service.ts`, `org-chart.ts`, `profit-goals.ts`, `ppc-daily-cap-constants.ts`, `session.ts`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `listing-score.ts` to `PPC Top-Up Automation`, `Auth & Staff Management`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `Root Layout`, `page.tsx`, `projects.ts`, `tabs.tsx`, `mail.ts`, `buildVideoBulk.ts`, `product-block.tsx`, `getStaffDirectory`, `session.ts`, `page.tsx`, `page.tsx`, `layout.tsx`, `nav.tsx`, `pricing-update.ts`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page.tsx`, `devDependencies`, `CalendarSummary`, `listing-table.tsx`, `shared.tsx`, `import-templates.ts`, `partners.ts`, `price-change-plans.ts`, `nav.tsx`, `service.ts`, `org-chart.ts`, `profit-goals.ts`, `getSession`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **What connects `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY` to the rest of the system?**
  _471 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Auth & Staff Management` be split into smaller, more focused modules?**
  _Cohesion score 0.14150943396226415 - nodes in this community are weakly interconnected._
- **Should `Package Dependencies (package.json)` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._
- **Should `Sponsored Brands Upload - Campaign Data` be split into smaller, more focused modules?**
  _Cohesion score 0.1225296442687747 - nodes in this community are weakly interconnected._