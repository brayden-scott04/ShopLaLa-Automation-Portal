# Graph Report - LaLaGreen-Automation-Portal  (2026-12-07)

## Corpus Check
- 289 files · ~240,480 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2321 nodes · 7960 edges · 98 communities (76 shown, 22 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.52)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `513fe9e3`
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
- sourcing-view.tsx
- completeSourcing
- ai-chat.ts
- use-persisted-state.ts
- page.tsx
- pricing-update.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 258 edges
2. `createServiceClient()` - 203 edges
3. `getSession()` - 154 edges
4. `useT()` - 108 edges
5. `createClient()` - 102 edges
6. `requireItemEdit()` - 66 edges
7. `Button()` - 53 edges
8. `assertItemAccess()` - 52 edges
9. `useCanEdit()` - 51 edges
10. `getT()` - 39 edges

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
  app/(portal)/market-ops/automations/trends/trends-view.tsx → lib/utils.ts

## Import Cycles
- None detected.

## Communities (98 total, 22 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.06
Nodes (60): buildRows(), DimsDiff(), dimsText(), FbaFeeTrackerView(), Filter, money(), num(), pct() (+52 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.06
Nodes (89): GET(), AcosScheduleCard(), isManualTopUpFuture(), LiveProjectionCard(), nextUpcomingSlot(), PpcTopUpPage(), relativeDayLabel(), statusBadgeClass() (+81 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.10
Nodes (68): sendBroadcast(), AccessibleCalendar, AccessResult, addCalendarMember(), addCalendarMembers(), assertAssigneesAllowed(), CalendarMember, copyTaskToDates() (+60 more)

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
Cohesion: 0.12
Nodes (27): distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), newBlock(), DATE_TIME, StatusFilter (+19 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.06
Nodes (26): PlaceholderPage(), adsBulkGenerator, advertisements, BASE_PATHS, bulkCampaignUpload, calendar, defineNavItem(), fbaFeeTracker (+18 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.19
Nodes (25): addRegionsTo(), addSkus(), addSkusGrouped(), ColumnDetectSchema, ColumnMapping, deleteSku(), detectColumnHeuristically(), detectColumnWithAi() (+17 more)

### Community 10 - "utils.ts"
Cohesion: 0.09
Nodes (37): WorkflowDiagram(), DeleteFileDialog(), TeamEditDialog(), UploadDialog(), EditStepButton(), FileList(), fill(), Segmented() (+29 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.19
Nodes (27): addQuote(), addSupplier(), archiveSourcing(), clip(), deleteQuotes(), deleteSourcingProduct(), deleteSupplier(), now() (+19 more)

### Community 13 - "Root Layout"
Cohesion: 0.12
Nodes (20): MarketplaceOptions(), formatPrice(), MasterListPage(), matchesRegion(), PullFromAmazonSheet(), PullResult, RegionFilter, RegionPicker() (+12 more)

### Community 14 - "Root Redirect Page"
Cohesion: 0.36
Nodes (6): Home(), FIXED_HREFS, FIXED_LANDING_PAGES, navItemForPath(), resolveLandingPath(), getMyLandingPath()

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.04
Nodes (45): Adding a Layer-1 group, Adding a new staff member, Adding a page to an existing group, Adding an API route, Ads Bulk Generator tables, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Architecture, Auth System (+37 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.09
Nodes (53): AccountSelect(), DepartmentDialog(), KIND_LABELS, knownLocations(), LabelsDialog(), NodeDialog(), PeopleDialog(), PersonRow() (+45 more)

### Community 25 - "projects.ts"
Cohesion: 0.13
Nodes (29): resolveMarketplace(), budgetFor(), POST(), AD_GROUP_MEDIA, AD_MEDIA, AdsCountry, adsHeaders(), adsPost() (+21 more)

### Community 26 - "page.tsx"
Cohesion: 0.11
Nodes (32): marketplace, MARKETPLACE_CODES, MARKETPLACE_IDS, Region, REGION_HOSTS, REGION_LABELS, asNumber(), callSpApi() (+24 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 41 - "build.ts"
Cohesion: 0.15
Nodes (23): GET(), ICONS, NotificationsPanel(), parseCount(), parseList(), useNotifications(), usePoll(), useUnreadCount() (+15 more)

### Community 42 - "projects.ts"
Cohesion: 0.15
Nodes (21): workflowAccess(), GET(), POST(), sourcingAccess(), GET(), POST(), POST(), deleteWorkflowFile() (+13 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.29
Nodes (17): compareProfileTasks(), StaffProfileView(), addFunctionalManager(), addTeamMember(), createTeam(), friendlyError(), removeFunctionalManager(), removeTeamMember() (+9 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.07
Nodes (60): FeeBreakdownBody(), money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPE_CURRENCY, SCOPES (+52 more)

### Community 45 - "mail.ts"
Cohesion: 0.09
Nodes (36): RFC-5322, blockTargetOf(), buildRawMessage(), cachedFetchMessages(), CRLF, dedupeAddresses(), encodeHeaderText(), extractText() (+28 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.11
Nodes (22): IMAGE_KINDS, POST(), SourcingProductInput, FILE_KINDS, isWorkbookName(), PACK_STRUCTURE_LABELS, PACK_STRUCTURES, PackStructure (+14 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.15
Nodes (31): SCOPE_OPTIONS, WEEKDAY_FULL, WEEKDAY_SHORT, ACCOUNT_NAMES, BlockedSendersDialog(), formatDay(), PingButton(), PingCandidate (+23 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.10
Nodes (29): PortalLayout(), DashboardLink(), foldKey(), foldListeners, initials(), isActive(), memoryPins, NavGroupSection() (+21 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.15
Nodes (36): DeleteScopeDialog(), NameCalendarDialog(), toResult(), TaskFormDialog(), CalendarPage(), isViewMode(), monthAnchor(), rangeFor() (+28 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.12
Nodes (43): HistoryList(), LevelBadge(), NewBadge(), skillHref(), skillText(), CoverageBar(), PersonChip(), SkillDetailView() (+35 more)

### Community 51 - "server.ts"
Cohesion: 0.13
Nodes (23): IncomingCampaign, BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow(), MATCH_LABEL (+15 more)

### Community 52 - "permissions.ts"
Cohesion: 0.09
Nodes (34): GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout(), SponsoredBrandsUploadLayout() (+26 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.12
Nodes (16): EMPTY_SIZES, LinkField(), ProductDetail(), quoteLabel(), QuoteRow(), SizeDialog(), SizeProps, RefLink() (+8 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.10
Nodes (32): cachedRecentEnvelopes(), connectionErrorMessage(), dropPooled(), envelopeSenders(), findSentMailbox(), findTrashMailbox(), folderPath(), getMailThreadImpl() (+24 more)

### Community 56 - "session.ts"
Cohesion: 0.21
Nodes (9): DashboardPage(), ManageAccessDialog(), BroadcastCandidate, PriorityChip(), UpcomingEvent, UpcomingTask, getStaffDirectory(), NAV_GROUPS (+1 more)

### Community 57 - "page.tsx"
Cohesion: 0.23
Nodes (17): addBlockedSender(), checkAddress(), clipNote(), duplicateError(), listBlockedSenders(), removeBlockedSender(), requireEdit(), requireView() (+9 more)

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.09
Nodes (33): AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip() (+25 more)

### Community 59 - "page-header.tsx"
Cohesion: 0.10
Nodes (28): CategoryPill(), FeedbackList(), BroadcastButton(), RequiredMark(), SaveField(), AlertDialogMedia(), AlertDialogOverlay(), Avatar() (+20 more)

### Community 60 - "nav.ts"
Cohesion: 0.09
Nodes (31): AlertActions(), AlertChange(), asImages(), asStrings(), BulletDiff(), imageId(), ImageRow(), norm() (+23 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.14
Nodes (27): BANDS, compareRows(), Filter, imagesMissing(), ListingScoreView(), OPPORTUNITIES, SORT_VALUE, ViewMode (+19 more)

### Community 62 - "page.tsx"
Cohesion: 0.10
Nodes (43): AddPriceDialog(), formatPercent(), ImportPricesSheet(), PriceCell(), PriceRow(), ProductsView(), addProductPrice(), cleanDetails() (+35 more)

### Community 63 - "build.ts"
Cohesion: 0.16
Nodes (19): bulkImportListingNotes(), BulkNotesResult, getListingDetail(), getListingScoreOverview(), ListingNotesInput, NOTE_COLUMN_LABELS, NoteColumn, noteColumnFor() (+11 more)

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.20
Nodes (13): AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts, parseLayout(), readLayout() (+5 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.12
Nodes (18): Block, BlockMode, ProductBlock(), todayIso(), toLines(), Option, SearchableSelect(), ChatPanel() (+10 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.11
Nodes (37): DayTasksDialog(), DayView(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS, formatDate(), Result (+29 more)

### Community 67 - "layout.tsx"
Cohesion: 0.13
Nodes (19): AlertRankCell(), AsinDetail(), buildRows(), CategoryRank, Delta(), Filter, KIND_SEVERITY, rankText() (+11 more)

### Community 68 - "listing-score.ts"
Cohesion: 0.06
Nodes (69): ActionResult, BrandLibraryItem, BrandLibrarySection(), AdsBulkGeneratorPage(), Step, STEPS, WizardStep, CalendarSidebar() (+61 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.16
Nodes (19): analyzeBulkPriceImport(), ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedPriceImportSheet, detectTargetColumnHeuristically(), extractRowsFromSheet() (+11 more)

### Community 70 - "nav.tsx"
Cohesion: 0.17
Nodes (19): Row, AsinBsrHistory, BsrAlert, BsrSnapshot, BsrSyncRun, daysBefore(), getAsinBsrHistory(), getTrendsOverview() (+11 more)

### Community 71 - "pricing-update.ts"
Cohesion: 0.12
Nodes (25): LoginPage(), LoginForm(), LEVEL_COLOR, MiniStat(), SkillProgress(), Card(), CardContent(), CardHeader() (+17 more)

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.12
Nodes (28): PartnerGrid(), PartnersView(), pricesHref(), Row, withField(), cleanShortName(), createPartner(), deletePartner() (+20 more)

### Community 73 - "task-form-dialog.tsx"
Cohesion: 0.19
Nodes (28): addTaskUpdate(), AssigneeDiff, AssigneeRow, assigneesFor(), createTrackedTask(), deleteTrackedTask(), editTaskUpdate(), insertUpdate() (+20 more)

### Community 74 - "page-header.tsx"
Cohesion: 0.15
Nodes (18): CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, threadKey(), viewKey(), listMailAccounts() (+10 more)

### Community 75 - "session.ts"
Cohesion: 0.08
Nodes (37): ManageUsersPage(), DefaultPageCard(), LanguageCard(), PasswordField(), SettingsPage(), DirectoryEntry, JobRoleEditor(), TeamPage() (+29 more)

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.13
Nodes (25): blockIssues(), BlockSummary, buildCampaigns(), buildName(), Campaign, campaignCountForBlock(), distributeKeywords(), shuffle() (+17 more)

### Community 77 - "page.tsx"
Cohesion: 0.10
Nodes (47): ActivePlan(), formatWhen(), parseMoney(), PlansMini(), PriceListDetail(), ProfitFigures(), ProfitTile(), RangeEditor() (+39 more)

### Community 78 - "devDependencies"
Cohesion: 0.19
Nodes (19): SkillsOverviewPage(), getPageGuide(), normalizePath(), PageGuide, Result, savePageGuide(), clearStaffSkill(), createSkill() (+11 more)

### Community 79 - "price-change-plans.ts"
Cohesion: 0.16
Nodes (15): BrandRow, IncomingCampaign, ResolveErr, ResolveOk, BaseCampaignInput, budgetFor(), buildSponsoredBrandsBulk(), CampaignInput (+7 more)

### Community 80 - "fba-fee-calculator.ts"
Cohesion: 0.27
Nodes (10): Avatar(), AVATAR_COLORS, avatarColor(), formatThreadDate(), MessageBody(), recipientsLine(), splitQuoted(), ThreadView() (+2 more)

### Community 81 - "restoreMailImpl"
Cohesion: 0.47
Nodes (4): InsertionPlan, naturalCompare(), planInsertions(), skuPrefix()

### Community 82 - "package.json"
Cohesion: 0.15
Nodes (17): Row, Align, BulletRatio(), Count(), ListingTableRow, Ratio(), SortState, Th() (+9 more)

### Community 83 - "nav.tsx"
Cohesion: 0.50
Nodes (4): EXCLUDED, getHolidayTasks(), getInstances(), HOLIDAY_COUNTRIES

### Community 84 - "devDependencies"
Cohesion: 0.11
Nodes (28): POST(), inter, metadata, RootLayout(), OrgChartPage(), CORE_VALUES, CoreValue, CoreValues() (+20 more)

### Community 86 - "CalendarSummary"
Cohesion: 0.29
Nodes (14): EventLine(), FeedbackRow(), changeLine(), dayLabel(), NotificationText, timeText(), timeValue(), useDayLabel() (+6 more)

### Community 87 - "canManageProfiles"
Cohesion: 0.35
Nodes (10): ALLOWED_STYLE_PROPS, ALLOWED_TAGS, decodeEntities(), emailHtmlToText(), escapeHtml(), sanitizeAttrs(), sanitizeEmailHtml(), sanitizeStyle() (+2 more)

### Community 88 - "package.json"
Cohesion: 0.11
Nodes (32): daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice(), HistoryTable(), NewBulkPricePlanSheet(), NewPricePlanSheet(), nextStepPrice() (+24 more)

### Community 89 - "session.ts"
Cohesion: 0.29
Nodes (8): POST(), clearSessionCookie(), getSecretKey(), SessionPayload, signSession(), verifySessionToken(), config, proxy()

### Community 90 - "canManageProfiles"
Cohesion: 0.11
Nodes (33): AccessRow(), accessSummary(), EMPTY_ACCESS, StaffMember, changeOwnPassword(), createStaffMember(), deleteStaffMember(), listStaff() (+25 more)

### Community 91 - "listing-table.tsx"
Cohesion: 0.21
Nodes (14): FeedbackPage(), FeedbackRow, listFeedback(), Result, SECTION, submitFeedback(), toItem(), FeedbackCategory (+6 more)

### Community 92 - "sourcing-view.tsx"
Cohesion: 0.27
Nodes (9): ProductDialog(), ConfirmDialog(), fileUrl(), SourcingImg(), EMPTY_TEXT, PROGRESS_STYLES, SourcingView(), progressOf() (+1 more)

### Community 93 - "completeSourcing"
Cohesion: 0.27
Nodes (10): completeSourcing(), fileNames(), getSourcingProduct(), listSourcingProducts(), loadProduct(), requireView(), toSummary(), completionIssues() (+2 more)

### Community 94 - "ai-chat.ts"
Cohesion: 0.39
Nodes (6): sendAiChatMessage(), ChatMessage, generateAssistantReply(), chatToolDefinitions, runChatTool(), SUBGROUP_LABELS

### Community 95 - "use-persisted-state.ts"
Cohesion: 0.43
Nodes (6): listeners, memory, readRaw(), subscribe(), usePersistedState(), writeRaw()

### Community 96 - "page.tsx"
Cohesion: 0.67
Nodes (3): PriceListPage(), priceList, getItemAccess()

### Community 97 - "pricing-update.ts"
Cohesion: 0.83
Nodes (3): fetchSkuDetail(), fetchSkuPricing(), requireStaff()

## Knowledge Gaps
- **407 isolated node(s):** `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem` (+402 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `calendar.ts`, `PPC Top-Up Automation`, `Sponsored Brands Upload - Campaign Data`, `PPC Schedule AI Import`, `utils.ts`, `sp-api.ts`, `build.ts`, `tabs.tsx`, `page-header.tsx`, `skeleton.tsx`, `fba-fee-tracker.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `fba-fee-calculator.ts`, `session.ts`, `fba-fee-tracker-constants.ts`, `nav.ts`, `marketplaces.ts`, `page.tsx`, `dashboard-access-grid.tsx`, `marketplaces.ts`, `alert-change.tsx`, `layout.tsx`, `listing-score.ts`, `pricing-update.ts`, `fba-fee-tracker-view.tsx`, `page-header.tsx`, `session.ts`, `task-form-dialog.tsx`, `page.tsx`, `fba-fee-calculator.ts`, `package.json`, `CalendarSummary`, `canManageProfiles`, `sourcing-view.tsx`?**
  _High betweenness centrality (0.155) - this node is a cross-community bridge._
- **Why does `getSession()` connect `Auth & Staff Management` to `calendar.ts`, `PPC Top-Up Automation`, `monday.com Dashboards — Comprehensive Reference`, `Sponsored Brands Bulk XLSX Builder`, `Root Redirect Page`, `sp-api.ts`, `projects.ts`, `build.ts`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `mail.ts`, `fba-fee-tracker.ts`, `product-block.tsx`, `server.ts`, `permissions.ts`, `getStaffDirectory`, `session.ts`, `page.tsx`, `page.tsx`, `build.ts`, `listing-score.ts`, `staff-drilldown.tsx`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page-header.tsx`, `session.ts`, `page.tsx`, `devDependencies`, `price-change-plans.ts`, `package.json`, `session.ts`, `canManageProfiles`, `listing-table.tsx`, `completeSourcing`, `ai-chat.ts`, `pricing-update.ts`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `task-form-dialog.tsx` to `calendar.ts`, `PPC Top-Up Automation`, `Auth & Staff Management`, `monday.com Dashboards — Comprehensive Reference`, `Sponsored Brands Bulk XLSX Builder`, `sp-api.ts`, `build.ts`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `buildVideoBulk.ts`, `product-block.tsx`, `getStaffDirectory`, `page.tsx`, `page.tsx`, `build.ts`, `listing-score.ts`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `session.ts`, `page.tsx`, `devDependencies`, `package.json`, `listing-table.tsx`, `completeSourcing`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **What connects `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY` to the rest of the system?**
  _410 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `calendar.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06298076923076923 - nodes in this community are weakly interconnected._
- **Should `PPC Top-Up Automation` be split into smaller, more focused modules?**
  _Cohesion score 0.05901389682086427 - nodes in this community are weakly interconnected._
- **Should `Auth & Staff Management` be split into smaller, more focused modules?**
  _Cohesion score 0.1010351966873706 - nodes in this community are weakly interconnected._