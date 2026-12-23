# Graph Report - LaLaGreen-Automation-Portal  (2026-12-22)

## Corpus Check
- 341 files · ~307,258 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2821 nodes · 9908 edges · 121 communities (91 shown, 30 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 34 edges (avg confidence: 0.54)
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
- import-templates.ts
- session.ts
- format.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 309 edges
2. `createServiceClient()` - 240 edges
3. `getSession()` - 178 edges
4. `useT()` - 161 edges
5. `createClient()` - 105 edges
6. `requireItemEdit()` - 73 edges
7. `Button()` - 63 edges
8. `getT()` - 59 edges
9. `useCanEdit()` - 58 edges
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

## Communities (121 total, 30 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.08
Nodes (43): GET(), LEVEL_CLASS, AccessChange, AccessImportDeletion, AccessImportPreview, AccessImportUser, applyStaffAccessImport(), effective() (+35 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.17
Nodes (22): AcosScheduleCard(), isManualTopUpFuture(), LiveProjectionCard(), localZoneAbbr(), ManualSlotPicker(), nextUpcomingSlot(), PpcTopUpPage(), relativeDayLabel() (+14 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.14
Nodes (49): ManageAccessDialog(), AccessResult, addCalendarMember(), addCalendarMembers(), assertAssigneesAllowed(), CalendarMember, copyTaskToDates(), createTask() (+41 more)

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
Cohesion: 0.13
Nodes (15): GET(), EXPORT_KINDS, ExportKind, NOT_AN_EXPORT, SyncDeletion, REGION_CELL_OPTIONS, REGION_WORDS, regionsCell() (+7 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.15
Nodes (6): PlaceholderPage(), advertisements, goalVsPerformance, inventory, orders, supplyChainAutomations

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.15
Nodes (20): TaskFormDialog(), WEEKDAY_FULL, WEEKDAY_SHORT, AccessibleCalendar, CalendarSummary, TaskInput, TaskUpdate, CalendarRole (+12 more)

### Community 10 - "utils.ts"
Cohesion: 0.08
Nodes (48): WorkflowDiagram(), DeleteFileDialog(), StepEditDialog(), TeamEditDialog(), toForm(), UploadDialog(), EditStepButton(), FileList() (+40 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.15
Nodes (23): GET(), ICONS, NotificationsPanel(), parseCount(), parseList(), useNotifications(), usePoll(), useUnreadCount() (+15 more)

### Community 13 - "Root Layout"
Cohesion: 0.11
Nodes (29): Row, BulkDimsResult, bulkUpdateTrueDims(), daysBefore(), DimsInput, DimsJson, FbaFeeOverview, FbaFeeSyncResult (+21 more)

### Community 14 - "Root Redirect Page"
Cohesion: 0.12
Nodes (30): buildRows(), FbaFeeTrackerView(), pct(), relativeTime(), TierBadge(), tierLabel(), Banded, dimensionalWeightOf() (+22 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.07
Nodes (27): Ads Bulk Generator tables, Calendar recurrence (`/others/calendar`), Company Inbox blocklist (`mail_blocked_senders`), Database (Supabase), Excel upload templates ("Download template"), Export → edit → import ("Export" buttons), FBA Fee Tracker tables, Feedback (`feedback`, `feedback_events`) (+19 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.09
Nodes (52): AccountSelect(), DepartmentDialog(), KIND_LABELS, knownLocations(), LabelsDialog(), NodeDialog(), PeopleDialog(), PersonRow() (+44 more)

### Community 25 - "projects.ts"
Cohesion: 0.11
Nodes (30): DeleteScopeDialog(), SCOPE_OPTIONS, NameCalendarDialog(), CalendarPage(), isViewMode(), monthAnchor(), rangeFor(), VIEW_OPTIONS (+22 more)

### Community 26 - "page.tsx"
Cohesion: 0.07
Nodes (82): BarLegend(), DayBar(), HourAxis(), Hours(), MinuteRange, UntimedBar(), wrapToDay(), ZoneSelect() (+74 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 41 - "build.ts"
Cohesion: 0.13
Nodes (20): inter, metadata, RootLayout(), CORE_VALUES, CoreValue, CoreValues(), I18nProvider(), en (+12 more)

### Community 42 - "projects.ts"
Cohesion: 0.20
Nodes (12): workflowAccess(), GET(), POST(), sourcingAccess(), GET(), IMAGE_KINDS, POST(), isValidScope() (+4 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.08
Nodes (61): BulkForm(), LaunchBulkDialog(), LaunchChecklist(), PhaseCard(), Props, StepEditor(), StepRow(), LaunchChecklistView() (+53 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.10
Nodes (32): addInto(), emptyTotals(), FeeBreakdown, FeeBreakdownFamily, FeeBreakdownType, FeeRow, getFeeBreakdown(), getProfitOverview() (+24 more)

### Community 45 - "mail.ts"
Cohesion: 0.11
Nodes (29): GET(), STATUS, blockTargetOf(), connectionErrorMessage(), dropPooled(), envelopeSenders(), findTrashMailbox(), folderPath() (+21 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.10
Nodes (49): LoginPage(), OrgChartPage(), ACTIVE_STAGES, archiveSourcing(), clip(), deleteQuote(), deleteSourcingProduct(), deleteSupplier() (+41 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.13
Nodes (26): InfoRow(), ProductDetail(), compareKey(), comparisonGroups(), isHttpUrl(), isMissing(), MergeKey, blankQuote() (+18 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.10
Nodes (33): foldKey(), foldListeners, initials(), isActive(), memoryPins, NavGroupSection(), NavLeaf(), parseFolds() (+25 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.10
Nodes (42): RegionPicker(), RegionTag(), addRegionsTo(), addSkus(), addSkusGrouped(), applyMasterListSync(), ColumnDetectSchema, ColumnMapping (+34 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.10
Nodes (43): BANDS, compareRows(), Filter, imagesMissing(), ListingScoreView(), OPPORTUNITIES, Row, SORT_VALUE (+35 more)

### Community 51 - "server.ts"
Cohesion: 0.13
Nodes (24): IncomingCampaign, POST(), BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow() (+16 more)

### Community 52 - "permissions.ts"
Cohesion: 0.07
Nodes (39): Home(), GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout() (+31 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.12
Nodes (13): adsBulkGenerator, BASE_PATHS, bulkCampaignUpload, companyInbox, defineNavItem(), masterList, newProductLaunchWorkflow, priceChangePlans (+5 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.15
Nodes (40): DayTasksDialog(), DayView(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS, formatDate(), Result (+32 more)

### Community 56 - "session.ts"
Cohesion: 0.16
Nodes (20): AMOUNT_HINTS, ColumnDetectSchema, ColumnMapping, COUNTRY_ALIASES, COUNTRY_HINTS, detectColumnBlocks(), detectColumnsWithAi(), DetectedSheet (+12 more)

### Community 57 - "page.tsx"
Cohesion: 0.23
Nodes (17): addBlockedSender(), checkAddress(), clipNote(), duplicateError(), listBlockedSenders(), removeBlockedSender(), requireEdit(), requireView() (+9 more)

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.22
Nodes (18): AcosManualTopUp, cancelAcosManualTopUp(), createAcosManualTopUp(), listAcosManualTopUps(), requirePageEdit(), requireStaff(), AcosBandSettings, AcosScheduleRow (+10 more)

### Community 59 - "page-header.tsx"
Cohesion: 0.08
Nodes (41): BrandLibrarySection(), SearchableSelect(), CalendarSidebar(), CategoryPill(), FeedbackList(), useCanEdit(), BroadcastButton(), AddPriceDialog() (+33 more)

### Community 60 - "nav.ts"
Cohesion: 0.12
Nodes (37): deleteFeedback(), getOrgChart(), getPageGuide(), normalizePath(), PageGuide, Result, savePageGuide(), getPriceForSku() (+29 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.05
Nodes (88): daysBefore(), formatDay(), Period, PERIODS, PriceHistoryPanel(), rangeLine(), ActivePlan(), formatWhen() (+80 more)

### Community 62 - "page.tsx"
Cohesion: 0.09
Nodes (39): addProductPrice(), cleanDetails(), cleanPrice(), deleteProductPrice(), importProductPrices(), listFactories(), listProductPrices(), NUMERIC_DETAILS (+31 more)

### Community 63 - "build.ts"
Cohesion: 0.16
Nodes (24): applyManualStep(), cancelPricePlans(), createBulkPricePlans(), createPricePlan(), listPricePlans(), PricePlan, PriceType, requirePageEdit() (+16 more)

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.20
Nodes (13): AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts, parseLayout(), readLayout() (+5 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.18
Nodes (21): SkillsOverviewPage(), StaffDrilldown(), Tab, compareProfileTasks(), StaffProfileView(), addFunctionalManager(), addTeamMember(), createTeam() (+13 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.15
Nodes (30): ACCOUNT_NAMES, Factory, PingCandidate, PingResult, announceNotificationsChanged(), markdownComponents, cellName(), ExcelBody() (+22 more)

### Community 67 - "layout.tsx"
Cohesion: 0.11
Nodes (35): isoDaysAgo(), pct(), ProductFilter, relativeTime(), Row, SearchTermsView(), SortKey, SortTh() (+27 more)

### Community 68 - "listing-score.ts"
Cohesion: 0.17
Nodes (28): sendBroadcast(), createBrand(), createKeywordTheme(), createVideoAsset(), deleteBrand(), deleteKeywordTheme(), deleteKeywordThemes(), deletePreset() (+20 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.18
Nodes (18): analyzeBulkPriceImport(), ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedPriceImportSheet, detectTargetColumnHeuristically(), extractRowsFromSheet() (+10 more)

### Community 70 - "nav.tsx"
Cohesion: 0.13
Nodes (24): Row, AsinBsrHistory, BsrAlert, BsrSnapshot, BsrSyncRun, daysBefore(), getAsinBsrHistory(), getTrendsOverview() (+16 more)

### Community 71 - "pricing-update.ts"
Cohesion: 0.20
Nodes (17): getStaffId(), createGoal(), deleteGoal(), getGoalProgress(), GOAL_SCOPES, GoalProgress, isValidDate(), listGoals() (+9 more)

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.11
Nodes (31): PartnerGrid(), PartnersView(), PicNames(), pricesHref(), Row, withField(), cleanShortName(), createPartner() (+23 more)

### Community 73 - "task-form-dialog.tsx"
Cohesion: 0.16
Nodes (13): DimsDiff(), dimsText(), Filter, money(), num(), readSyncStarted(), SkuDetail(), SortKey (+5 more)

### Community 74 - "page-header.tsx"
Cohesion: 0.14
Nodes (19): BlockedSendersDialog(), formatDay(), CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, threadKey() (+11 more)

### Community 75 - "session.ts"
Cohesion: 0.11
Nodes (39): EMPTY_ACCESS, StaffMember, DefaultPageCard(), LanguageCard(), PasswordField(), SettingsPage(), DirectoryEntry, JobRoleEditor() (+31 more)

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.09
Nodes (36): TYPE_LABEL, blockIssues(), BlockSummary, buildCampaigns(), buildName(), Campaign, campaignCountForBlock(), distributeKeywords() (+28 more)

### Community 77 - "page.tsx"
Cohesion: 0.18
Nodes (15): cachedFetchMessages(), cachedRecentEnvelopes(), findSentMailbox(), getMailMessageImpl(), getMailThreadImpl(), getRepliedUidsImpl(), getTitanEmail(), getTitanRepliedUids() (+7 more)

### Community 78 - "devDependencies"
Cohesion: 0.25
Nodes (18): AdsBulkGeneratorPage(), Step, BrandLogo, createBrandLogo(), createStoreUrl(), deleteBrandLogo(), deletePdpPreset(), deleteStoreUrl() (+10 more)

### Community 79 - "price-change-plans.ts"
Cohesion: 0.08
Nodes (45): POST(), BrandRow, IncomingCampaign, ResolveErr, resolveMarketplace(), ResolveOk, budgetFor(), POST() (+37 more)

### Community 80 - "fba-fee-calculator.ts"
Cohesion: 0.20
Nodes (11): Avatar(), AVATAR_COLORS, avatarColor(), formatThreadDate(), MessageBody(), recipientsLine(), splitQuoted(), ThreadView() (+3 more)

### Community 81 - "restoreMailImpl"
Cohesion: 0.10
Nodes (35): fetchSkuPricing(), requireStaff(), marketplace, MARKETPLACE_CODES, MARKETPLACE_IDS, Region, REGION_HOSTS, REGION_LABELS (+27 more)

### Community 82 - "package.json"
Cohesion: 0.09
Nodes (34): RFC-5322, buildRawMessage(), CRLF, dedupeAddresses(), encodeHeaderText(), extractText(), fetchMessages(), findImageParts() (+26 more)

### Community 83 - "nav.tsx"
Cohesion: 0.09
Nodes (30): AlertChange(), asImages(), asStrings(), BulletDiff(), imageId(), ImageRow(), norm(), SEVERITY_STYLES (+22 more)

### Community 84 - "devDependencies"
Cohesion: 0.50
Nodes (4): EXCLUDED, getHolidayTasks(), getInstances(), HOLIDAY_COUNTRIES

### Community 86 - "CalendarSummary"
Cohesion: 0.09
Nodes (57): PageHeader(), HistoryList(), LevelBadge(), NewBadge(), skillHref(), skillText(), CoverageBar(), PersonChip() (+49 more)

### Community 87 - "canManageProfiles"
Cohesion: 0.35
Nodes (10): ALLOWED_STYLE_PROPS, ALLOWED_TAGS, decodeEntities(), emailHtmlToText(), escapeHtml(), sanitizeAttrs(), sanitizeEmailHtml(), sanitizeStyle() (+2 more)

### Community 88 - "package.json"
Cohesion: 0.08
Nodes (38): daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice(), HistoryTable(), MarketplaceOptions(), NewBulkPricePlanSheet(), NewPricePlanSheet() (+30 more)

### Community 89 - "session.ts"
Cohesion: 0.26
Nodes (6): sendAiChatMessage(), ChatMessage, generateAssistantReply(), chatToolDefinitions, runChatTool(), SUBGROUP_LABELS

### Community 91 - "listing-table.tsx"
Cohesion: 0.13
Nodes (25): FeedbackPage(), FeedbackWidget(), listeners, readHidden(), subscribe(), writeHidden(), addFeedbackNote(), cleanNote() (+17 more)

### Community 93 - "staff-drilldown.tsx"
Cohesion: 0.08
Nodes (38): AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip() (+30 more)

### Community 94 - "import-templates.ts"
Cohesion: 0.18
Nodes (17): bulkImportListingNotes(), BulkNotesResult, getListingDetail(), getListingScoreOverview(), ListingNotesInput, NOTE_COLUMN_LABELS, NoteColumn, noteColumnFor() (+9 more)

### Community 95 - "price-list-import.tsx"
Cohesion: 0.27
Nodes (9): GET(), GET(), PortalLayout(), DashboardLink(), Topbar(), getMyPermissions, isAllowed(), importTemplateEntry() (+1 more)

### Community 96 - "marketplaces.ts"
Cohesion: 0.28
Nodes (10): GET(), computeProjectedRows(), computeRunningTotals(), orderedSlots(), orderedSlotsWithDates(), resolveCycleDates(), buildDailyCapExport(), CHANGE_FILL (+2 more)

### Community 97 - "partners.ts"
Cohesion: 0.07
Nodes (57): ActionResult, BrandLibraryItem, distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), Block (+49 more)

### Community 98 - "trends-view.tsx"
Cohesion: 0.09
Nodes (38): FactoryDialog(), FactoryForm(), QuoteDialog(), QuoteForm(), WIDE_FIELDS, ExcelViewer(), Column, FactoryCard() (+30 more)

### Community 99 - "permissions.ts"
Cohesion: 0.08
Nodes (32): FeeBreakdownBody(), money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPE_CURRENCY, SCOPES (+24 more)

### Community 100 - "task-form-dialog.tsx"
Cohesion: 0.15
Nodes (13): devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, tsx, @types/bcryptjs, @types/mailparser (+5 more)

### Community 101 - "chart.tsx"
Cohesion: 0.23
Nodes (8): DashboardPage(), BroadcastCandidate, UpcomingEvent, UpcomingTask, getStaffDirectory(), calendar, tasks, filterItems()

### Community 102 - "chart.tsx"
Cohesion: 0.24
Nodes (10): ChartContext, ChartContextProps, ChartLegendContent(), ChartTooltipContent(), getPayloadConfigFromPayload(), INITIAL_DIMENSION, THEMES, TooltipNameType (+2 more)

### Community 103 - "use-persisted-state.ts"
Cohesion: 0.24
Nodes (13): SourcingProductInput, SourcingRef, cellText(), ID_ALIASES, normalizeHeader(), parseLinkCell(), parsePriority(), parseSourcingMatrix() (+5 more)

### Community 104 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.18
Nodes (10): Architecture, Default page (`staff.default_page`), graphify, Internationalization (English / 中文), Key Conventions, Key File Reference, LaLaGreen Automation Portal — Developer Guide, Page Header Component (+2 more)

### Community 105 - "ppc-marketplace-time.ts"
Cohesion: 0.27
Nodes (10): LocalSlot(), MarketplaceClock(), dayShiftLabel(), LocalSlotTime, MARKETPLACE_TIMEZONES, marketplaceTimeZone(), partsFormatter(), partsFormatters (+2 more)

### Community 106 - "Auth System"
Cohesion: 0.22
Nodes (9): Adding a new staff member, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Auth System, Environment variables, How it works, Login flow, Page access levels (view-only vs edit), Public routes (no auth required) (+1 more)

### Community 107 - "ppc-top-up-chart.tsx"
Cohesion: 0.36
Nodes (9): PpcTopUpCharts(), cancelManualTopUp(), createManualTopUp(), listManualTopUps(), ManualTopUp, requirePageEdit(), requireStaff(), ppcTopUp (+1 more)

### Community 108 - "sourcing-template.ts"
Cohesion: 0.25
Nodes (14): GET(), SOURCING_IMPORT_COLUMNS, addExampleSheet(), addInstructionsSheet(), buildSourcingTemplate(), EXAMPLE_ROWS, EXPORT_COLUMNS, EXPORT_RULES (+6 more)

### Community 109 - "ppc-daily-cap.ts"
Cohesion: 0.33
Nodes (10): CountryConfig, fetchAllScheduleRows(), findIncompleteCountries(), getDailyCapConfig(), requirePageEdit(), requireStaff(), ScheduleRow, updateCountrySettings() (+2 more)

### Community 110 - "package.json"
Cohesion: 0.22
Nodes (8): name, private, scripts, build, dev, lint, start, version

### Community 112 - "Navigation & Adding a Page"
Cohesion: 0.50
Nodes (4): Adding a Layer-1 group, Adding a page to an existing group, Adding an API route, Navigation & Adding a Page

### Community 120 - "import-templates.ts"
Cohesion: 0.17
Nodes (20): FLEXIBILITY_HELP, FLEXIBILITY_OPTIONS, IMPORT_COLUMNS, addExportMarker(), dataSheetNames(), ExportMarker, isMarkerSheet(), addExampleSheet() (+12 more)

### Community 124 - "session.ts"
Cohesion: 0.18
Nodes (18): POST(), POST(), fetchAllRows(), getSkillDetail(), getSkillsOverview(), getStaffSkills(), historyOrEmpty(), toLocale() (+10 more)

### Community 128 - "format.ts"
Cohesion: 0.10
Nodes (39): AccessRow(), accessSummary(), DeleteEventTransfers(), ManageUsersPage(), StaffAccessImportDialog(), EventLine(), FeedbackRow(), FIXED_PAGES (+31 more)

## Knowledge Gaps
- **492 isolated node(s):** `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem` (+487 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `format.ts`, `calendar.ts`, `Sponsored Brands Upload - Campaign Data`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `Root Redirect Page`, `sp-api.ts`, `page.tsx`, `tabs.tsx`, `fba-fee-tracker.ts`, `fba-fee-calculator.ts`, `getStaffDirectory`, `marketplaces.ts`, `dashboard-access-grid.tsx`, `marketplaces.ts`, `alert-change.tsx`, `layout.tsx`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page-header.tsx`, `session.ts`, `task-form-dialog.tsx`, `fba-fee-calculator.ts`, `nav.tsx`, `CalendarSummary`, `package.json`, `listing-table.tsx`, `staff-drilldown.tsx`, `partners.ts`, `trends-view.tsx`, `permissions.ts`, `chart.tsx`, `chart.tsx`?**
  _High betweenness centrality (0.171) - this node is a cross-community bridge._
- **Why does `getSession()` connect `nav.ts` to `calendar.ts`, `Auth & Staff Management`, `PPC Schedule AI Import`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `Root Layout`, `sp-api.ts`, `projects.ts`, `page.tsx`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `product-block.tsx`, `server.ts`, `permissions.ts`, `session.ts`, `page.tsx`, `fba-fee-tracker-constants.ts`, `marketplaces.ts`, `page.tsx`, `build.ts`, `marketplaces.ts`, `layout.tsx`, `listing-score.ts`, `staff-drilldown.tsx`, `nav.tsx`, `pricing-update.ts`, `fba-fee-tracker-view.tsx`, `page-header.tsx`, `session.ts`, `page.tsx`, `devDependencies`, `price-change-plans.ts`, `restoreMailImpl`, `package.json`, `CalendarSummary`, `session.ts`, `listing-table.tsx`, `import-templates.ts`, `price-list-import.tsx`, `marketplaces.ts`, `chart.tsx`, `ppc-top-up-chart.tsx`, `sourcing-template.ts`, `ppc-daily-cap.ts`, `session.ts`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `listing-score.ts` to `calendar.ts`, `Auth & Staff Management`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `Root Layout`, `sp-api.ts`, `projects.ts`, `page.tsx`, `projects.ts`, `tabs.tsx`, `mail.ts`, `buildVideoBulk.ts`, `product-block.tsx`, `page.tsx`, `fba-fee-tracker-constants.ts`, `nav.ts`, `marketplaces.ts`, `page.tsx`, `build.ts`, `marketplaces.ts`, `layout.tsx`, `nav.tsx`, `pricing-update.ts`, `fba-fee-tracker-view.tsx`, `session.ts`, `devDependencies`, `CalendarSummary`, `listing-table.tsx`, `import-templates.ts`, `ppc-top-up-chart.tsx`, `ppc-daily-cap.ts`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **What connects `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY` to the rest of the system?**
  _495 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `calendar.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08244897959183674 - nodes in this community are weakly interconnected._
- **Should `Auth & Staff Management` be split into smaller, more focused modules?**
  _Cohesion score 0.1403921568627451 - nodes in this community are weakly interconnected._
- **Should `Package Dependencies (package.json)` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._