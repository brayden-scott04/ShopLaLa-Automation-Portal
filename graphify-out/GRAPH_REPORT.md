# Graph Report - LaLaGreen-Automation-Portal  (2026-12-07)

## Corpus Check
- 296 files · ~248,633 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2406 nodes · 8333 edges · 96 communities (74 shown, 22 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.53)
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
- ai-chat.ts
- use-persisted-state.ts
- page.tsx
- pricing-update.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 272 edges
2. `createServiceClient()` - 207 edges
3. `getSession()` - 159 edges
4. `useT()` - 119 edges
5. `createClient()` - 102 edges
6. `requireItemEdit()` - 66 edges
7. `Button()` - 55 edges
8. `assertItemAccess()` - 52 edges
9. `useCanEdit()` - 51 edges
10. `getT()` - 41 edges

## Surprising Connections (you probably didn't know these)
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/dashboard/profit-analytics/page.tsx → lib/utils.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `SortTh()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `RegionPicker()` --calls--> `cleanRegions()`  [EXTRACTED]
  app/(portal)/market-ops/master-list/page.tsx → lib/sku-regions.ts
- `RegionTag()` --calls--> `cleanRegions()`  [EXTRACTED]
  app/(portal)/market-ops/master-list/page.tsx → lib/sku-regions.ts

## Import Cycles
- None detected.

## Communities (96 total, 22 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.06
Nodes (61): buildRows(), DimsDiff(), dimsText(), FbaFeeTrackerView(), Filter, money(), num(), pct() (+53 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.16
Nodes (31): AcosScheduleCard(), isManualTopUpFuture(), LiveProjectionCard(), nextUpcomingSlot(), PpcTopUpPage(), relativeDayLabel(), statusBadgeClass(), toNumericAmount() (+23 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.05
Nodes (136): DayTasksDialog(), DayView(), DeleteScopeDialog(), ManageAccessDialog(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS (+128 more)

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
Cohesion: 0.07
Nodes (78): BarLegend(), DayBar(), HourAxis(), Hours(), MinuteRange, wrapToDay(), ZoneSelect(), MiniStat() (+70 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.09
Nodes (21): PlaceholderPage(), adsBulkGenerator, advertisements, BASE_PATHS, bulkCampaignUpload, calendar, companyInbox, defineNavItem() (+13 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.17
Nodes (27): addRegionsTo(), addSkus(), addSkusGrouped(), ColumnDetectSchema, ColumnMapping, deleteSku(), detectColumnHeuristically(), detectColumnWithAi() (+19 more)

### Community 10 - "utils.ts"
Cohesion: 0.07
Nodes (56): POST(), WorkflowDiagram(), DeleteFileDialog(), fromForm(), LANG_KEYS, Save, SaveFooter(), Section (+48 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.15
Nodes (34): addQuote(), addSupplier(), archiveSourcing(), clip(), completeSourcing(), deleteQuotes(), deleteSourcingProduct(), deleteSupplier() (+26 more)

### Community 13 - "Root Layout"
Cohesion: 0.12
Nodes (21): MarketplaceOptions(), formatPrice(), MasterListPage(), matchesRegion(), PullFromAmazonSheet(), PullResult, RegionFilter, RegionPicker() (+13 more)

### Community 14 - "Root Redirect Page"
Cohesion: 0.17
Nodes (25): DefaultPageCard(), changeOwnPassword(), createStaffMember(), deleteStaffMember(), getDefaultPageSettings(), landingChoices(), listStaff(), renameStaffMember() (+17 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.04
Nodes (46): Adding a Layer-1 group, Adding a new staff member, Adding a page to an existing group, Adding an API route, Ads Bulk Generator tables, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Architecture, Auth System (+38 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.09
Nodes (52): DepartmentDialog(), KIND_LABELS, knownLocations(), LabelsDialog(), NodeDialog(), PeopleDialog(), TopDialog(), useAccountForName() (+44 more)

### Community 25 - "projects.ts"
Cohesion: 0.14
Nodes (23): AD_GROUP_MEDIA, AD_MEDIA, AdsCountry, adsHeaders(), adsPost(), AdsProfile, CAMPAIGN_MEDIA, createSbAdGroup() (+15 more)

### Community 26 - "page.tsx"
Cohesion: 0.13
Nodes (29): marketplace, asNumber(), callSpApi(), callSpApiJson(), chunk(), credentialsFor(), extractFeaturedPricing(), extractOfferPrice() (+21 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 41 - "build.ts"
Cohesion: 0.19
Nodes (18): GET(), ICONS, NotificationsPanel(), countUnread(), getUnreadNotificationCount(), listNotifications(), markAllNotificationsRead(), markNotificationRead() (+10 more)

### Community 42 - "projects.ts"
Cohesion: 0.20
Nodes (15): workflowAccess(), GET(), sourcingAccess(), GET(), IMAGE_KINDS, POST(), IncomingCampaign, POST() (+7 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.21
Nodes (20): StaffDrilldown(), Tab, compareProfileTasks(), StaffProfileView(), addFunctionalManager(), addTeamMember(), createTeam(), friendlyError() (+12 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.10
Nodes (38): money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPE_CURRENCY, SCOPES, sgtDate() (+30 more)

### Community 45 - "mail.ts"
Cohesion: 0.07
Nodes (60): RFC-5322, blockTargetOf(), buildRawMessage(), cachedFetchMessages(), cachedRecentEnvelopes(), connectionErrorMessage(), CRLF, dedupeAddresses() (+52 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.06
Nodes (57): EMPTY_SIZES, LinkField(), ProductDetail(), quoteLabel(), QuoteRow(), MOVE_OPTIONS, ProductDialog(), ProductForm() (+49 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.14
Nodes (31): SCOPE_OPTIONS, ACCOUNT_NAMES, BlockedSendersDialog(), formatDay(), BroadcastCandidate, PingButton(), PingCandidate, PingResult (+23 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.10
Nodes (38): accessSummary(), ManageUsersPage(), PortalLayout(), foldKey(), foldListeners, initials(), isActive(), memoryPins (+30 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.17
Nodes (23): AcosManualTopUp, createAcosManualTopUp(), listAcosManualTopUps(), requirePageEdit(), requireStaff(), AcosBandSettings, AcosScheduleRow, getAcosTopupConfig() (+15 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.10
Nodes (54): HistoryList(), LevelBadge(), NewBadge(), skillHref(), skillText(), CoverageBar(), PersonChip(), SkillDetailView() (+46 more)

### Community 51 - "server.ts"
Cohesion: 0.12
Nodes (22): BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow(), MATCH_LABEL, SB_MAG_HEADER (+14 more)

### Community 52 - "permissions.ts"
Cohesion: 0.09
Nodes (28): GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout(), SponsoredBrandsUploadLayout() (+20 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.10
Nodes (10): OrgChartPage(), ViewOnlyBadge(), PageHeader(), ProductsView(), fbaFeeTracker, listingScore, newProductLaunchWorkflow, partners (+2 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.14
Nodes (20): FeeBreakdownBody(), addInto(), emptyTotals(), FeeBreakdown, FeeBreakdownFamily, FeeBreakdownType, FeeRow, getFeeBreakdown() (+12 more)

### Community 56 - "session.ts"
Cohesion: 0.19
Nodes (17): POST(), RootLayout(), DashboardPage(), CORE_VALUES, CoreValue, CoreValues(), toLocale(), zh (+9 more)

### Community 57 - "page.tsx"
Cohesion: 0.21
Nodes (18): addBlockedSender(), checkAddress(), clipNote(), duplicateError(), listBlockedSenders(), removeBlockedSender(), requireEdit(), Result (+10 more)

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.13
Nodes (25): AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip() (+17 more)

### Community 59 - "page-header.tsx"
Cohesion: 0.06
Nodes (42): SearchableSelect(), Delta(), SortTh(), StatTile(), CalendarSidebar(), ChatPanel(), markdownComponents, TextPair() (+34 more)

### Community 60 - "nav.ts"
Cohesion: 0.18
Nodes (21): AMOUNT_HINTS, analyzeScheduleImport(), ColumnDetectSchema, ColumnMapping, COUNTRY_ALIASES, COUNTRY_HINTS, detectColumnBlocks(), detectColumnsWithAi() (+13 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.05
Nodes (89): BANDS, compareRows(), Filter, imagesMissing(), ListingScoreView(), OPPORTUNITIES, Row, SORT_VALUE (+81 more)

### Community 62 - "page.tsx"
Cohesion: 0.11
Nodes (42): AddPriceDialog(), DetailSelect(), formatPercent(), ImportPricesSheet(), PriceCell(), PriceRow(), addProductPrice(), cleanDetails() (+34 more)

### Community 63 - "build.ts"
Cohesion: 0.25
Nodes (18): AdsBulkGeneratorPage(), Step, BrandLogo, createBrandLogo(), createStoreUrl(), deleteBrandLogo(), deletePdpPreset(), deleteStoreUrl() (+10 more)

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.20
Nodes (13): AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts, parseLayout(), readLayout() (+5 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.14
Nodes (21): ActionResult, BrandLibraryItem, BrandLibrarySection(), Option, AssetsSection(), BrandsSection(), COUNTRIES, DeleteConfirm() (+13 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.22
Nodes (14): GET(), fetchAllScheduleRows(), findIncompleteCountries(), getDailyCapConfig(), requirePageEdit(), requireStaff(), ScheduleRow, updateCountrySettings() (+6 more)

### Community 67 - "layout.tsx"
Cohesion: 0.39
Nodes (6): SegmentOption, Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger()

### Community 68 - "listing-score.ts"
Cohesion: 0.14
Nodes (33): STEPS, WizardStep, Preset, CampaignProduct, createBrand(), createKeywordTheme(), createVideoAsset(), deleteBrand() (+25 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.18
Nodes (18): analyzeBulkPriceImport(), ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedPriceImportSheet, detectTargetColumnHeuristically(), extractRowsFromSheet() (+10 more)

### Community 70 - "nav.tsx"
Cohesion: 0.09
Nodes (37): LoginPage(), Block, BlockMode, AlertRankCell(), AsinDetail(), buildRows(), CategoryRank, Filter (+29 more)

### Community 71 - "pricing-update.ts"
Cohesion: 0.21
Nodes (12): ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartTooltipContent(), getPayloadConfigFromPayload(), INITIAL_DIMENSION (+4 more)

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.14
Nodes (27): PartnerGrid(), PartnersView(), pricesHref(), Row, withField(), cleanShortName(), createPartner(), deletePartner() (+19 more)

### Community 73 - "task-form-dialog.tsx"
Cohesion: 0.17
Nodes (26): addTaskUpdate(), AssigneeDiff, AssigneeRow, assigneesFor(), createTrackedTask(), deleteTrackedTask(), editTaskUpdate(), insertUpdate() (+18 more)

### Community 74 - "page-header.tsx"
Cohesion: 0.16
Nodes (17): CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, threadKey(), viewKey(), listMailAccounts() (+9 more)

### Community 75 - "session.ts"
Cohesion: 0.12
Nodes (17): AccessRow(), LanguageCard(), PasswordField(), JobRoleEditor(), DashboardLink(), BroadcastButton(), PriorityChip(), EditStepButton() (+9 more)

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.08
Nodes (43): distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), newBlock(), ProductBlock(), todayIso() (+35 more)

### Community 77 - "page.tsx"
Cohesion: 0.10
Nodes (48): ActivePlan(), formatWhen(), parseMoney(), PlansMini(), PriceListDetail(), ProfitFigures(), ProfitTile(), RangeEditor() (+40 more)

### Community 78 - "devDependencies"
Cohesion: 0.15
Nodes (23): POST(), SkillsOverviewPage(), PageGuideButton(), sendBroadcast(), getOrgChart(), getPageGuide(), normalizePath(), Result (+15 more)

### Community 79 - "price-change-plans.ts"
Cohesion: 0.14
Nodes (22): POST(), BrandRow, IncomingCampaign, ResolveErr, resolveMarketplace(), ResolveOk, budgetFor(), POST() (+14 more)

### Community 80 - "fba-fee-calculator.ts"
Cohesion: 0.27
Nodes (10): Avatar(), AVATAR_COLORS, avatarColor(), formatThreadDate(), MessageBody(), recipientsLine(), splitQuoted(), ThreadView() (+2 more)

### Community 81 - "restoreMailImpl"
Cohesion: 0.47
Nodes (4): InsertionPlan, naturalCompare(), planInsertions(), skuPrefix()

### Community 82 - "package.json"
Cohesion: 0.33
Nodes (7): extractText(), fetchMessages(), findTextPart(), flattenAddresses(), htmlToPlainText(), referencesOf(), shopifyCustomerAddress()

### Community 83 - "nav.tsx"
Cohesion: 0.29
Nodes (5): MARKETPLACE_CODES, MARKETPLACE_IDS, Region, REGION_HOSTS, REGION_LABELS

### Community 84 - "devDependencies"
Cohesion: 0.11
Nodes (28): inter, metadata, EventLine(), changeLine(), dayLabel(), NotificationText, timeText(), timeValue() (+20 more)

### Community 86 - "CalendarSummary"
Cohesion: 0.24
Nodes (10): FeedbackList(), FeedbackRow(), FIXED_PAGES, PAGES, usePageLabel(), addFeedbackNote(), cleanNote(), getOne() (+2 more)

### Community 87 - "canManageProfiles"
Cohesion: 0.35
Nodes (10): ALLOWED_STYLE_PROPS, ALLOWED_TAGS, decodeEntities(), emailHtmlToText(), escapeHtml(), sanitizeAttrs(), sanitizeEmailHtml(), sanitizeStyle() (+2 more)

### Community 88 - "package.json"
Cohesion: 0.13
Nodes (26): daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice(), HistoryTable(), NewBulkPricePlanSheet(), NewPricePlanSheet(), nextStepPrice() (+18 more)

### Community 89 - "session.ts"
Cohesion: 0.60
Nodes (5): parseCount(), parseList(), useNotifications(), usePoll(), useUnreadCount()

### Community 90 - "canManageProfiles"
Cohesion: 0.13
Nodes (23): Home(), EMPTY_ACCESS, StaffMember, ALL_ITEM_IDS, getMyLandingPath(), landingPathFor(), NO_VIEW_ONLY, resolveAll() (+15 more)

### Community 91 - "listing-table.tsx"
Cohesion: 0.16
Nodes (21): CategoryPill(), DATE_TIME, StatusFilter, FeedbackWidget(), listeners, readHidden(), subscribe(), writeHidden() (+13 more)

### Community 94 - "ai-chat.ts"
Cohesion: 0.20
Nodes (11): SettingsPage(), DirectoryEntry, TeamPage(), sendAiChatMessage(), getCurrentUser(), getStaffDirectory(), ChatMessage, generateAssistantReply() (+3 more)

### Community 95 - "use-persisted-state.ts"
Cohesion: 0.43
Nodes (6): listeners, memory, readRaw(), subscribe(), usePersistedState(), writeRaw()

### Community 96 - "page.tsx"
Cohesion: 0.32
Nodes (6): PriceListPage(), FeedbackPage(), listFeedback(), feedback, priceList, getItemAccess()

### Community 97 - "pricing-update.ts"
Cohesion: 0.83
Nodes (3): fetchSkuDetail(), fetchSkuPricing(), requireStaff()

## Knowledge Gaps
- **421 isolated node(s):** `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem` (+416 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `calendar.ts`, `Auth & Staff Management`, `Sponsored Brands Upload - Campaign Data`, `PPC Schedule AI Import`, `utils.ts`, `sp-api.ts`, `build.ts`, `tabs.tsx`, `page-header.tsx`, `buildVideoBulk.ts`, `skeleton.tsx`, `fba-fee-tracker.ts`, `fba-fee-calculator.ts`, `fba-fee-calculator.ts`, `getStaffDirectory`, `fba-fee-tracker-constants.ts`, `marketplaces.ts`, `page.tsx`, `dashboard-access-grid.tsx`, `marketplaces.ts`, `layout.tsx`, `nav.tsx`, `pricing-update.ts`, `fba-fee-tracker-view.tsx`, `page-header.tsx`, `session.ts`, `task-form-dialog.tsx`, `page.tsx`, `devDependencies`, `fba-fee-calculator.ts`, `devDependencies`, `CalendarSummary`, `canManageProfiles`, `listing-table.tsx`?**
  _High betweenness centrality (0.166) - this node is a cross-community bridge._
- **Why does `getSession()` connect `devDependencies` to `calendar.ts`, `PPC Top-Up Automation`, `Auth & Staff Management`, `PPC Schedule AI Import`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `Root Redirect Page`, `sp-api.ts`, `build.ts`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `mail.ts`, `fba-fee-tracker.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `getStaffDirectory`, `session.ts`, `page.tsx`, `fba-fee-tracker-constants.ts`, `nav.ts`, `marketplaces.ts`, `page.tsx`, `build.ts`, `alert-change.tsx`, `listing-score.ts`, `staff-drilldown.tsx`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page-header.tsx`, `page.tsx`, `price-change-plans.ts`, `CalendarSummary`, `package.json`, `canManageProfiles`, `listing-table.tsx`, `ai-chat.ts`, `page.tsx`, `pricing-update.ts`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `listing-score.ts` to `calendar.ts`, `PPC Top-Up Automation`, `Auth & Staff Management`, `PPC Schedule AI Import`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `sp-api.ts`, `build.ts`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `mail.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `page.tsx`, `fba-fee-tracker-constants.ts`, `marketplaces.ts`, `page.tsx`, `build.ts`, `alert-change.tsx`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page.tsx`, `devDependencies`, `CalendarSummary`, `package.json`, `listing-table.tsx`, `page.tsx`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **What connects `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY` to the rest of the system?**
  _424 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `calendar.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06153846153846154 - nodes in this community are weakly interconnected._
- **Should `Auth & Staff Management` be split into smaller, more focused modules?**
  _Cohesion score 0.05022359821121431 - nodes in this community are weakly interconnected._
- **Should `Package Dependencies (package.json)` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._