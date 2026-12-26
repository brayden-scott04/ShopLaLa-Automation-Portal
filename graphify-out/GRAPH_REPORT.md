# Graph Report - LaLaGreen-Automation-Portal  (2026-12-26)

## Corpus Check
- 372 files · ~329,184 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 3028 nodes · 10851 edges · 126 communities (98 shown, 28 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 42 edges (avg confidence: 0.55)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7a7fae21`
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
- page.tsx
- page.tsx
- page.tsx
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

## Communities (126 total, 28 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.08
Nodes (47): GET(), AccessRow(), accessSummary(), EMPTY_ACCESS, StaffMember, LEVEL_CLASS, AccessChange, AccessImportDeletion (+39 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.20
Nodes (19): AcosManualTopUp, AcosBandSettings, AcosScheduleRow, getAcosTopupConfig(), requirePageEdit(), requireStaff(), updateAcosBandSettings(), updateAcosTopupSchedule() (+11 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.12
Nodes (61): POST(), AccessResult, addCalendarMember(), addCalendarMembers(), assertAssigneesAllowed(), copyTaskToDates(), createTask(), deleteCalendar() (+53 more)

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
Cohesion: 0.10
Nodes (21): GET(), MasterListSyncPreview, EXPORT_KINDS, ExportKind, NOT_AN_EXPORT, planDeletes(), SyncDeletion, SyncInfo (+13 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.11
Nodes (16): PlaceholderPage(), adsBulkGenerator, advertisements, BASE_PATHS, bulkCampaignUpload, defineNavItem(), finance, goalVsPerformance (+8 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.13
Nodes (16): AccessibleCalendar, CalendarMember, TaskInput, TaskUpdate, CalendarMemberRole, CalendarRole, FIXED_CALENDAR_COLORS, RepeatFreq (+8 more)

### Community 10 - "utils.ts"
Cohesion: 0.08
Nodes (48): WorkflowDiagram(), DeleteFileDialog(), StepEditDialog(), TeamEditDialog(), toForm(), UploadDialog(), EditStepButton(), FileList() (+40 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.12
Nodes (31): GET(), changeLine(), dayLabel(), NotificationText, timeText(), timeValue(), useNotificationText(), withBoldTitle() (+23 more)

### Community 13 - "Root Layout"
Cohesion: 0.14
Nodes (24): BulkDimsResult, daysBefore(), DimsInput, DimsJson, DimsValues, FbaFeeOverview, FbaFeeSyncResult, FeeAlert (+16 more)

### Community 14 - "Root Redirect Page"
Cohesion: 0.12
Nodes (27): Row, FeeSnapshot, TrueDims, Banded, dimensionalWeightOf(), disposalFromShipping(), DisposalResult, expectedDisposalFee() (+19 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.07
Nodes (28): Ads Bulk Generator tables, Calendar recurrence (`/others/calendar`), Central Library (`library_requests`, `library_documents`, storage bucket `library`), Company Inbox blocklist (`mail_blocked_senders`), Database (Supabase), Excel upload templates ("Download template"), Export → edit → import ("Export" buttons), FBA Fee Tracker tables (+20 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.09
Nodes (53): AccountSelect(), DepartmentDialog(), KIND_LABELS, knownLocations(), LabelsDialog(), NodeDialog(), PeopleDialog(), PersonRow() (+45 more)

### Community 25 - "projects.ts"
Cohesion: 0.08
Nodes (29): SubmitInput, fbaTrueDimsAdapter, LIBRARY_ADAPTERS, listingNotesAdapter, CountryChanges, currentSchedule(), ppcDailyCapAdapter, priceChangePlansAdapter (+21 more)

### Community 26 - "page.tsx"
Cohesion: 0.07
Nodes (81): BarLegend(), DayBar(), HourAxis(), Hours(), MinuteRange, UntimedBar(), wrapToDay(), ZoneSelect() (+73 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 29 - "client.ts"
Cohesion: 0.10
Nodes (35): DepartmentSection(), UploadPreset, RestoreDialog(), SubmitForApprovalProps, Kind, Step, UploadDialog(), UploadDialogInner() (+27 more)

### Community 41 - "build.ts"
Cohesion: 0.12
Nodes (41): GET(), GET(), LibraryPage(), LibraryView(), approveInternal(), approveLibraryRequest(), backupSource(), cancelLibraryRequest() (+33 more)

### Community 42 - "projects.ts"
Cohesion: 0.12
Nodes (20): IMAGE_KINDS, POST(), setQuoteStatus(), FILE_KINDS, isQuoteStatus(), isWorkbookName(), parseRefs(), QUOTE_FIELD_COLUMNS (+12 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.08
Nodes (59): BulkForm(), LaunchBulkDialog(), LaunchChecklist(), PhaseCard(), Props, StepEditor(), LaunchTab, average() (+51 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.10
Nodes (32): addInto(), emptyTotals(), FeeBreakdown, FeeBreakdownFamily, FeeBreakdownType, FeeRow, getFeeBreakdown(), getProfitOverview() (+24 more)

### Community 45 - "mail.ts"
Cohesion: 0.09
Nodes (36): GET(), STATUS, cachedRecentEnvelopes(), connectionErrorMessage(), dropPooled(), envelopeSenders(), findSentMailbox(), findTrashMailbox() (+28 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.11
Nodes (41): FactoryForm(), archiveSourcing(), clip(), deleteQuote(), deleteSourcingProduct(), deleteSupplier(), deleteUnusedPhotos(), fileNames() (+33 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.11
Nodes (28): ExcelBody(), InfoRow(), ProductDetail(), compareKey(), comparisonGroups(), isHttpUrl(), isMissing(), MergeKey (+20 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.14
Nodes (24): foldKey(), foldListeners, initials(), isActive(), memoryPins, NavGroupSection(), NavLeaf(), parseFolds() (+16 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.12
Nodes (38): RegionPicker(), RegionTag(), addRegionsTo(), addSkus(), addSkusGrouped(), applyMasterListSync(), ColumnDetectSchema, ColumnMapping (+30 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.15
Nodes (24): ListingCard(), LengthBar(), ListingSheet(), Align, BulletRatio(), Count(), ListingTable(), Ratio() (+16 more)

### Community 51 - "server.ts"
Cohesion: 0.13
Nodes (23): IncomingCampaign, BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow(), MATCH_LABEL (+15 more)

### Community 52 - "permissions.ts"
Cohesion: 0.09
Nodes (34): GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout(), SearchTermsLayout() (+26 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.10
Nodes (11): PriceListPage(), OrgChartPage(), ViewOnlyBadge(), PageHeader(), fbaFeeTracker, launchChecklist, partners, priceList (+3 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.10
Nodes (61): DayTasksDialog(), DayView(), DeleteScopeDialog(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS, NameCalendarDialog() (+53 more)

### Community 56 - "session.ts"
Cohesion: 0.19
Nodes (20): AMOUNT_HINTS, analyzeScheduleImport(), ColumnDetectSchema, ColumnMapping, COUNTRY_ALIASES, COUNTRY_HINTS, detectColumnBlocks(), detectColumnsWithAi() (+12 more)

### Community 57 - "page.tsx"
Cohesion: 0.20
Nodes (20): ACCOUNT_NAMES, BlockedSendersDialog(), formatDay(), addBlockedSender(), checkAddress(), clipNote(), duplicateError(), listBlockedSenders() (+12 more)

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.23
Nodes (16): isManualTopUpFuture(), PpcTopUpCharts(), cancelAcosManualTopUp(), createAcosManualTopUp(), listAcosManualTopUps(), requirePageEdit(), requireStaff(), getStaffId() (+8 more)

### Community 59 - "page-header.tsx"
Cohesion: 0.08
Nodes (39): FeeBreakdownBody(), money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPE_CURRENCY, SCOPES (+31 more)

### Community 60 - "nav.ts"
Cohesion: 0.17
Nodes (15): POST(), LoginPage(), sendBroadcast(), bulkUpdateTrueDims(), ACTIVE_STAGES, importSourcingRequests(), planSourcingImport(), previewSourcingImport() (+7 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.13
Nodes (26): addPriceListSku(), allRangeSkus(), CostRow, getPriceList(), importPriceList(), listSkuPricePlans(), loadStoredRanges(), MergedRange (+18 more)

### Community 62 - "page.tsx"
Cohesion: 0.14
Nodes (26): addProductPrice(), cleanDetails(), cleanPrice(), deleteProductPrice(), getPriceForSku(), importProductPrices(), listFactories(), listProductPrices() (+18 more)

### Community 63 - "build.ts"
Cohesion: 0.22
Nodes (15): PricePlan, PriceType, amountOf(), applyPlanSync(), HEADERS, norm(), parsePlanSheet(), planSync() (+7 more)

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.13
Nodes (22): DefaultPageCard(), AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts, parseLayout() (+14 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.16
Nodes (21): ActionResult, BrandLibraryItem, Option, TYPE_LABEL, COUNTRIES, DeleteConfirm(), SyncNotice(), SubmitForApprovalDialog() (+13 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.11
Nodes (41): SCOPE_OPTIONS, WEEKDAY_FULL, WEEKDAY_SHORT, ChatPanel(), markdownComponents, Factory, PingButton(), PingCandidate (+33 more)

### Community 67 - "layout.tsx"
Cohesion: 0.11
Nodes (29): isoDaysAgo(), pct(), relativeTime(), Row, SearchTermsView(), SourcesTable(), toRow(), checkRange() (+21 more)

### Community 68 - "listing-score.ts"
Cohesion: 0.17
Nodes (28): createBrand(), createKeywordTheme(), createVideoAsset(), deleteBrand(), deleteKeywordTheme(), deleteKeywordThemes(), deletePreset(), deleteProduct() (+20 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.18
Nodes (18): analyzeBulkPriceImport(), ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedPriceImportSheet, detectTargetColumnHeuristically(), extractRowsFromSheet() (+10 more)

### Community 70 - "nav.tsx"
Cohesion: 0.09
Nodes (37): AlertRankCell(), AsinDetail(), buildRows(), CategoryRank, Delta(), Filter, KIND_SEVERITY, rankText() (+29 more)

### Community 71 - "pricing-update.ts"
Cohesion: 0.22
Nodes (16): createGoal(), deleteGoal(), getGoalProgress(), GOAL_SCOPES, GoalProgress, isValidDate(), listGoals(), MetricSumRow (+8 more)

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.13
Nodes (24): PartnersView(), withField(), cleanShortName(), createPartner(), deletePartner(), friendlyError(), listPartners(), movePartner() (+16 more)

### Community 73 - "task-form-dialog.tsx"
Cohesion: 0.15
Nodes (21): buildRows(), DimsDiff(), dimsText(), FbaFeeTrackerView(), Filter, money(), num(), pct() (+13 more)

### Community 74 - "page-header.tsx"
Cohesion: 0.15
Nodes (18): CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, threadKey(), viewKey(), listMailAccounts() (+10 more)

### Community 75 - "session.ts"
Cohesion: 0.15
Nodes (27): applyStaffAccessImport(), changeOwnPassword(), createStaffMember(), deleteStaffMember(), DeletionEvent, getDefaultPageSettings(), getDeletionPreview(), landingChoices() (+19 more)

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.07
Nodes (50): blockIssues(), BlockSummary, buildCampaigns(), buildName(), Campaign, campaignCountForBlock(), distributeKeywords(), shuffle() (+42 more)

### Community 77 - "page.tsx"
Cohesion: 0.13
Nodes (31): ActivePlan(), formatWhen(), parseMoney(), PlansMini(), PriceListDetail(), ProfitFigures(), ProfitTile(), RangeEditor() (+23 more)

### Community 78 - "devDependencies"
Cohesion: 0.13
Nodes (31): distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), AdsBulkGeneratorPage(), Step, Block (+23 more)

### Community 79 - "price-change-plans.ts"
Cohesion: 0.08
Nodes (45): POST(), BrandRow, IncomingCampaign, ResolveErr, resolveMarketplace(), ResolveOk, budgetFor(), POST() (+37 more)

### Community 80 - "fba-fee-calculator.ts"
Cohesion: 0.20
Nodes (11): Avatar(), AVATAR_COLORS, avatarColor(), formatThreadDate(), MessageBody(), recipientsLine(), splitQuoted(), ThreadView() (+3 more)

### Community 81 - "restoreMailImpl"
Cohesion: 0.10
Nodes (35): fetchSkuDetail(), fetchSkuPricing(), requireStaff(), marketplace, MARKETPLACE_CODES, MARKETPLACE_IDS, Region, REGION_HOSTS (+27 more)

### Community 82 - "package.json"
Cohesion: 0.08
Nodes (41): RFC-5322, blockTargetOf(), buildRawMessage(), cachedFetchMessages(), CRLF, dedupeAddresses(), encodeHeaderText(), extractText() (+33 more)

### Community 83 - "nav.tsx"
Cohesion: 0.13
Nodes (18): AlertActions(), AlertChange(), AlertHeading(), asImages(), asStrings(), BulletDiff(), imageId(), ImageRow() (+10 more)

### Community 84 - "devDependencies"
Cohesion: 0.31
Nodes (12): NewPricePlanSheet(), applyManualStep(), cancelPricePlans(), createBulkPricePlans(), createPricePlan(), listPricePlans(), requirePageEdit(), requirePlanAccess() (+4 more)

### Community 86 - "CalendarSummary"
Cohesion: 0.06
Nodes (85): SkillsOverviewPage(), useLibraryPendingCount(), PageGuideButton(), HistoryList(), LevelBadge(), NewBadge(), skillHref(), skillText() (+77 more)

### Community 87 - "canManageProfiles"
Cohesion: 0.35
Nodes (10): ALLOWED_STYLE_PROPS, ALLOWED_TAGS, decodeEntities(), emailHtmlToText(), escapeHtml(), sanitizeAttrs(), sanitizeEmailHtml(), sanitizeStyle() (+2 more)

### Community 88 - "package.json"
Cohesion: 0.08
Nodes (37): daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice(), HistoryTable(), MarketplaceOptions(), NewBulkPricePlanSheet(), NewSaleNotice() (+29 more)

### Community 89 - "session.ts"
Cohesion: 0.20
Nodes (12): ManageAccessDialog(), SettingsPage(), DirectoryEntry, JobRoleEditor(), TeamPage(), sendAiChatMessage(), getCurrentUser(), getStaffDirectory() (+4 more)

### Community 91 - "listing-table.tsx"
Cohesion: 0.15
Nodes (21): FeedbackPage(), FeedbackWidget(), listeners, readHidden(), subscribe(), writeHidden(), FeedbackRow, listFeedback() (+13 more)

### Community 92 - "shared.tsx"
Cohesion: 0.22
Nodes (8): ActivePlanRef, Flexibility, PriceChange, priceChanges(), PriceHistory, PriceHistoryPoint, VARIABLE_RATE, VARIABLE_RATES

### Community 93 - "staff-drilldown.tsx"
Cohesion: 0.11
Nodes (27): AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip() (+19 more)

### Community 94 - "import-templates.ts"
Cohesion: 0.20
Nodes (16): bulkImportListingNotes(), BulkNotesResult, getListingDetail(), getListingScoreOverview(), ListingNotesInput, NOTE_COLUMN_LABELS, NoteColumn, noteColumnFor() (+8 more)

### Community 95 - "price-list-import.tsx"
Cohesion: 0.18
Nodes (15): GET(), workflowAccess(), GET(), sourcingAccess(), GET(), GET(), PortalLayout(), Sidebar() (+7 more)

### Community 96 - "marketplaces.ts"
Cohesion: 0.16
Nodes (21): AcosScheduleCard(), LiveProjectionCard(), localZoneAbbr(), ManualSlotPicker(), nextUpcomingSlot(), PpcTopUpPage(), relativeDayLabel(), statusBadgeClass() (+13 more)

### Community 97 - "partners.ts"
Cohesion: 0.08
Nodes (43): BrandLibrarySection(), SearchableSelect(), CalendarSidebar(), AssetsSection(), KeywordGarageSection(), useCanEdit(), BroadcastButton(), AddSkuDialog() (+35 more)

### Community 98 - "trends-view.tsx"
Cohesion: 0.15
Nodes (21): FactoryDialog(), QuoteDialog(), QuoteForm(), WIDE_FIELDS, ExcelViewer(), Column, FactoryCard(), importedSpan() (+13 more)

### Community 99 - "permissions.ts"
Cohesion: 0.10
Nodes (32): BANDS, compareRows(), Filter, imagesMissing(), ListingScoreView(), OPPORTUNITIES, Row, SORT_VALUE (+24 more)

### Community 100 - "task-form-dialog.tsx"
Cohesion: 0.12
Nodes (24): POST(), inter, metadata, RootLayout(), I18nProvider(), LOCALE_LABELS, LOCALE_TAGS, toLocale() (+16 more)

### Community 101 - "chart.tsx"
Cohesion: 0.15
Nodes (13): DashboardPage(), CORE_VALUES, CoreValue, CoreValues(), BroadcastCandidate, useDayLabel(), PriorityChip(), UpcomingEvent (+5 more)

### Community 102 - "chart.tsx"
Cohesion: 0.17
Nodes (27): addTaskUpdate(), AssigneeDiff, AssigneeRow, assigneesFor(), createTrackedTask(), deleteTrackedTask(), editTaskUpdate(), insertUpdate() (+19 more)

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
Cohesion: 0.15
Nodes (21): GET(), FlexibilityHint(), FLEXIBILITY_HELP, FLEXIBILITY_OPTIONS, cellText(), IMPORT_COLUMNS, ImportColumn, normalize() (+13 more)

### Community 108 - "sourcing-template.ts"
Cohesion: 0.22
Nodes (16): SOURCING_IMPORT_COLUMNS, ExportMarker, PriceListExport, addExampleSheet(), addInstructionsSheet(), buildSourcingTemplate(), EXAMPLE_ROWS, EXPORT_COLUMNS (+8 more)

### Community 109 - "ppc-daily-cap.ts"
Cohesion: 0.20
Nodes (15): GET(), CountryConfig, fetchAllScheduleRows(), findIncompleteCountries(), getDailyCapConfig(), requirePageEdit(), requireStaff(), ScheduleRow (+7 more)

### Community 110 - "package.json"
Cohesion: 0.25
Nodes (19): compareProfileTasks(), NewTeamDialog(), PersonChip(), StaffProfileView(), TaskPriorityPill(), addFunctionalManager(), addTeamMember(), createTeam() (+11 more)

### Community 111 - "sku-grouping.ts"
Cohesion: 0.39
Nodes (8): daysBefore(), formatDay(), Period, PERIODS, PriceHistoryPanel(), rangeLine(), getSkuPriceHistory(), pct()

### Community 112 - "Navigation & Adding a Page"
Cohesion: 0.50
Nodes (4): Adding a Layer-1 group, Adding a page to an existing group, Adding an API route, Navigation & Adding a Page

### Community 113 - "page.tsx"
Cohesion: 0.15
Nodes (18): ALLOWED, DETAIL_HEADERS, DETAIL_KEYS, FactoryRef, MATERIALS, parseDetail(), parsePrice(), parsePriceMatrix() (+10 more)

### Community 114 - "page.tsx"
Cohesion: 0.20
Nodes (11): POST(), getLibraryContext(), LibraryContext, store, clearSessionCookie(), getSecretKey(), SessionPayload, signSession() (+3 more)

### Community 115 - "page.tsx"
Cohesion: 0.38
Nodes (4): StaffDrilldown(), Tab, getStaffProfile(), listProfileTasks()

### Community 116 - "page.tsx"
Cohesion: 0.47
Nodes (4): InsertionPlan, naturalCompare(), planInsertions(), skuPrefix()

### Community 117 - "xlsx"
Cohesion: 0.18
Nodes (10): pasteToFile(), ReadSheet, exportRegions(), masterListAdapter, Mode, readWorkbook(), StoredSku, dataSheetNames() (+2 more)

### Community 118 - "signedFileUrl"
Cohesion: 0.43
Nodes (6): listeners, memory, readRaw(), subscribe(), usePersistedState(), writeRaw()

### Community 120 - "import-templates.ts"
Cohesion: 0.68
Nodes (7): addExportMarker(), addExampleSheet(), addInstructionsSheet(), buildImportTemplate(), fill(), requiredLabel(), styleHeader()

### Community 128 - "format.ts"
Cohesion: 0.08
Nodes (51): DeleteEventTransfers(), ManageUsersPage(), LanguageCard(), PasswordField(), StaffAccessImportDialog(), DashboardLink(), EventLine(), FeedbackRow() (+43 more)

## Knowledge Gaps
- **513 isolated node(s):** `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem` (+508 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `partners.ts` to `calendar.ts`, `format.ts`, `Sponsored Brands Upload - Campaign Data`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `sp-api.ts`, `page.tsx`, `client.ts`, `build.ts`, `tabs.tsx`, `skeleton.tsx`, `fba-fee-tracker.ts`, `fba-fee-calculator.ts`, `getStaffDirectory`, `page.tsx`, `page-header.tsx`, `dashboard-access-grid.tsx`, `marketplaces.ts`, `alert-change.tsx`, `layout.tsx`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page-header.tsx`, `task-form-dialog.tsx`, `page.tsx`, `devDependencies`, `fba-fee-calculator.ts`, `nav.tsx`, `CalendarSummary`, `package.json`, `listing-table.tsx`, `staff-drilldown.tsx`, `price-list-import.tsx`, `trends-view.tsx`, `permissions.ts`, `chart.tsx`, `ppc-top-up-chart.tsx`, `package.json`, `sku-grouping.ts`?**
  _High betweenness centrality (0.154) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `listing-score.ts` to `calendar.ts`, `format.ts`, `Auth & Staff Management`, `PPC Top-Up Automation`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `Root Layout`, `sp-api.ts`, `projects.ts`, `page.tsx`, `build.ts`, `projects.ts`, `tabs.tsx`, `mail.ts`, `buildVideoBulk.ts`, `product-block.tsx`, `getStaffDirectory`, `page.tsx`, `fba-fee-tracker-constants.ts`, `nav.ts`, `marketplaces.ts`, `page.tsx`, `build.ts`, `layout.tsx`, `nav.tsx`, `pricing-update.ts`, `fba-fee-tracker-view.tsx`, `session.ts`, `devDependencies`, `devDependencies`, `CalendarSummary`, `listing-table.tsx`, `import-templates.ts`, `price-list-import.tsx`, `chart.tsx`, `ppc-daily-cap.ts`, `package.json`, `page.tsx`?**
  _High betweenness centrality (0.102) - this node is a cross-community bridge._
- **Why does `getSession()` connect `Auth & Staff Management` to `calendar.ts`, `format.ts`, `PPC Top-Up Automation`, `PPC Schedule AI Import`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `Root Layout`, `sp-api.ts`, `page.tsx`, `build.ts`, `tabs.tsx`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `product-block.tsx`, `server.ts`, `permissions.ts`, `getStaffDirectory`, `session.ts`, `page.tsx`, `fba-fee-tracker-constants.ts`, `nav.ts`, `marketplaces.ts`, `page.tsx`, `build.ts`, `layout.tsx`, `listing-score.ts`, `staff-drilldown.tsx`, `nav.tsx`, `pricing-update.ts`, `fba-fee-tracker-view.tsx`, `page-header.tsx`, `session.ts`, `devDependencies`, `price-change-plans.ts`, `restoreMailImpl`, `package.json`, `devDependencies`, `CalendarSummary`, `session.ts`, `listing-table.tsx`, `import-templates.ts`, `price-list-import.tsx`, `chart.tsx`, `chart.tsx`, `ppc-top-up-chart.tsx`, `ppc-daily-cap.ts`, `package.json`, `page.tsx`, `page.tsx`, `getMyLandingPath`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **What connects `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY` to the rest of the system?**
  _516 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `calendar.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07727272727272727 - nodes in this community are weakly interconnected._
- **Should `Auth & Staff Management` be split into smaller, more focused modules?**
  _Cohesion score 0.1195134849286092 - nodes in this community are weakly interconnected._
- **Should `Package Dependencies (package.json)` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._