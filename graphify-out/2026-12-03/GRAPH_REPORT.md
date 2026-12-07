# Graph Report - LaLaGreen-Automation-Portal  (2026-12-03)

## Corpus Check
- 284 files · ~235,811 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2278 nodes · 7783 edges · 91 communities (69 shown, 22 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.52)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a2bf6ce3`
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
- canManageProfiles
- package.json
- canManageProfiles
- listing-table.tsx
- session.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 256 edges
2. `createServiceClient()` - 193 edges
3. `getSession()` - 147 edges
4. `useT()` - 107 edges
5. `createClient()` - 99 edges
6. `requireItemEdit()` - 64 edges
7. `Button()` - 52 edges
8. `assertItemAccess()` - 52 edges
9. `useCanEdit()` - 51 edges
10. `getT()` - 39 edges

## Surprising Connections (you probably didn't know these)
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/dashboard/profit-analytics/page.tsx → lib/utils.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `SortTh()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/trends/trends-view.tsx → lib/utils.ts
- `SortTh()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/trends/trends-view.tsx → lib/utils.ts

## Import Cycles
- None detected.

## Communities (91 total, 22 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.06
Nodes (60): buildRows(), DimsDiff(), dimsText(), FbaFeeTrackerView(), Filter, money(), num(), pct() (+52 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.17
Nodes (28): AcosScheduleCard(), isManualTopUpFuture(), LiveProjectionCard(), nextUpcomingSlot(), PpcTopUpPage(), relativeDayLabel(), statusBadgeClass(), toNumericAmount() (+20 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.15
Nodes (47): AccessResult, addCalendarMember(), addCalendarMembers(), assertAssigneesAllowed(), CalendarMember, copyTaskToDates(), createCalendar(), createTask() (+39 more)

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
Cohesion: 0.12
Nodes (28): PartnerGrid(), PartnersView(), pricesHref(), Row, withField(), cleanShortName(), createPartner(), deletePartner() (+20 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.07
Nodes (23): PlaceholderPage(), adsBulkGenerator, advertisements, BASE_PATHS, bulkCampaignUpload, companyInbox, defineNavItem(), fbaFeeTracker (+15 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.05
Nodes (76): RegionPicker(), RegionTag(), applyManualStep(), cancelPricePlans(), createBulkPricePlans(), createPricePlan(), listPricePlans(), requirePageEdit() (+68 more)

### Community 10 - "utils.ts"
Cohesion: 0.09
Nodes (36): WorkflowDiagram(), DeleteFileDialog(), TeamEditDialog(), UploadDialog(), EditStepButton(), FileList(), fill(), Segmented() (+28 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.05
Nodes (89): IMAGE_KINDS, POST(), SizeProps, createBrand(), createKeywordTheme(), createVideoAsset(), deleteBrand(), deleteKeywordTheme() (+81 more)

### Community 13 - "Root Layout"
Cohesion: 0.12
Nodes (22): MarketplaceOptions(), formatPrice(), MasterListPage(), matchesRegion(), PullFromAmazonSheet(), PullResult, RegionFilter, SkuDetailDialog() (+14 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.05
Nodes (43): Adding a Layer-1 group, Adding a new staff member, Adding a page to an existing group, Adding an API route, Ads Bulk Generator tables, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Architecture, Auth System (+35 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.09
Nodes (53): AccountSelect(), DepartmentDialog(), KIND_LABELS, knownLocations(), LabelsDialog(), NodeDialog(), PeopleDialog(), PersonRow() (+45 more)

### Community 25 - "projects.ts"
Cohesion: 0.13
Nodes (28): budgetFor(), POST(), AD_GROUP_MEDIA, AD_MEDIA, AdsCountry, adsHeaders(), adsPost(), AdsProfile (+20 more)

### Community 26 - "page.tsx"
Cohesion: 0.13
Nodes (28): money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPE_CURRENCY, SCOPES, sgtDate() (+20 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 41 - "build.ts"
Cohesion: 0.15
Nodes (23): GET(), ICONS, NotificationsPanel(), parseCount(), parseList(), useNotifications(), usePoll(), useUnreadCount() (+15 more)

### Community 42 - "projects.ts"
Cohesion: 0.14
Nodes (22): workflowAccess(), GET(), POST(), sourcingAccess(), GET(), DashboardPage(), PortalLayout(), deleteWorkflowFile() (+14 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.08
Nodes (47): AccessRow(), LanguageCard(), PasswordField(), SettingsPage(), DashboardLink(), LoginForm(), SaveFooter(), foldKey() (+39 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.11
Nodes (31): FeeBreakdownBody(), addInto(), emptyTotals(), FeeBreakdownFamily, FeeBreakdownType, FeeRow, getFeeBreakdown(), getProfitOverview() (+23 more)

### Community 45 - "mail.ts"
Cohesion: 0.09
Nodes (31): RFC-5322, buildRawMessage(), CRLF, dedupeAddresses(), encodeHeaderText(), extractText(), fetchMessages(), findTextPart() (+23 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.18
Nodes (21): AMOUNT_HINTS, analyzeScheduleImport(), ColumnDetectSchema, ColumnMapping, COUNTRY_ALIASES, COUNTRY_HINTS, detectColumnBlocks(), detectColumnsWithAi() (+13 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.21
Nodes (22): DeleteScopeDialog(), SCOPE_OPTIONS, NameCalendarDialog(), PingButton(), PingCandidate, PingResult, announceNotificationsChanged(), markdownComponents (+14 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.11
Nodes (36): Result, SearchResults(), toResult(), TaskFormDialog(), WEEKDAY_FULL, WEEKDAY_SHORT, AccessibleCalendar, CalendarSummary (+28 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.17
Nodes (29): ManageAccessDialog(), WeekView(), CalendarPage(), isViewMode(), monthAnchor(), rangeFor(), VIEW_OPTIONS, ViewMode (+21 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.07
Nodes (81): EventLine(), useRelativeTime(), PageGuideDialog(), HistoryList(), LevelBadge(), NewBadge(), skillHref(), skillText() (+73 more)

### Community 51 - "server.ts"
Cohesion: 0.13
Nodes (24): IncomingCampaign, POST(), BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow() (+16 more)

### Community 52 - "permissions.ts"
Cohesion: 0.08
Nodes (29): GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout(), SponsoredBrandsUploadLayout() (+21 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.12
Nodes (25): EMPTY_SIZES, LinkField(), ProductDetail(), quoteLabel(), QuoteRow(), MOVE_OPTIONS, ProductDialog(), ProductForm() (+17 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.15
Nodes (22): cachedFetchMessages(), cachedRecentEnvelopes(), dropPooled(), findSentMailbox(), getMailMessageImpl(), getMailThreadImpl(), getRepliedUidsImpl(), getTitanEmail() (+14 more)

### Community 56 - "session.ts"
Cohesion: 0.14
Nodes (17): DirectoryEntry, JobRoleEditor(), TeamPage(), SkillsOverviewPage(), BroadcastButton(), BroadcastCandidate, PageGuideButton(), getOrgChart() (+9 more)

### Community 57 - "page.tsx"
Cohesion: 0.26
Nodes (6): sendAiChatMessage(), ChatMessage, generateAssistantReply(), chatToolDefinitions, runChatTool(), SUBGROUP_LABELS

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.05
Nodes (82): AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip() (+74 more)

### Community 59 - "page-header.tsx"
Cohesion: 0.08
Nodes (33): Option, SearchableSelect(), CalendarSidebar(), TextPair(), LengthBar(), BulletRatio(), Count(), Ratio() (+25 more)

### Community 60 - "nav.ts"
Cohesion: 0.12
Nodes (27): ActionResult, BrandLibraryItem, UPLOADABLE_COUNTRIES, UploadResponse, newBlock(), ProductBlock(), toLines(), COUNTRIES (+19 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.05
Nodes (89): BANDS, compareRows(), Filter, imagesMissing(), ListingScoreView(), OPPORTUNITIES, Row, SORT_VALUE (+81 more)

### Community 62 - "page.tsx"
Cohesion: 0.10
Nodes (44): AddPriceDialog(), DetailSelect(), formatPercent(), ImportPricesSheet(), PriceCell(), PriceRow(), ProductsView(), addProductPrice() (+36 more)

### Community 63 - "build.ts"
Cohesion: 0.15
Nodes (12): ChatPanel(), markdownComponents, TaskFormInner(), todayLocal(), CharCount(), formatWhen(), TaskUpdates(), Label() (+4 more)

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.20
Nodes (13): AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts, parseLayout(), readLayout() (+5 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.18
Nodes (16): distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), Block, BlockMode, newBlock() (+8 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.19
Nodes (21): DayTasksDialog(), DayView(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS, formatDate(), Section() (+13 more)

### Community 67 - "layout.tsx"
Cohesion: 0.18
Nodes (23): BrandLibrarySection(), AdsBulkGeneratorPage(), Step, AssetsSection(), BrandsSection(), KeywordGarageSection(), useCanEdit(), BrandLogo (+15 more)

### Community 68 - "listing-score.ts"
Cohesion: 0.18
Nodes (16): STEPS, WizardStep, Preset, PageHeader(), Card(), CardContent(), CardDescription(), CardHeader() (+8 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.16
Nodes (19): analyzeBulkPriceImport(), ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedPriceImportSheet, detectTargetColumnHeuristically(), extractRowsFromSheet() (+11 more)

### Community 70 - "nav.tsx"
Cohesion: 0.11
Nodes (31): AlertRankCell(), AsinDetail(), buildRows(), CategoryRank, Delta(), Filter, KIND_SEVERITY, rankText() (+23 more)

### Community 71 - "pricing-update.ts"
Cohesion: 0.17
Nodes (17): POST(), BrandRow, IncomingCampaign, ResolveErr, resolveMarketplace(), ResolveOk, BaseCampaignInput, budgetFor() (+9 more)

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.19
Nodes (19): PpcTopUpCharts(), assertCountryExists(), CountryConfig, fetchAllScheduleRows(), findIncompleteCountries(), getDailyCapConfig(), getStaffId(), requirePageEdit() (+11 more)

### Community 73 - "task-form-dialog.tsx"
Cohesion: 0.24
Nodes (16): AcosManualTopUp, createAcosManualTopUp(), listAcosManualTopUps(), requirePageEdit(), requireStaff(), AcosBandSettings, AcosScheduleRow, getAcosTopupConfig() (+8 more)

### Community 74 - "page-header.tsx"
Cohesion: 0.16
Nodes (17): CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, threadKey(), viewKey(), listMailAccounts() (+9 more)

### Community 75 - "session.ts"
Cohesion: 0.22
Nodes (11): changeLine(), dayLabel(), NotificationText, timeText(), timeValue(), useDayLabel(), useNotificationText(), withBoldTitle() (+3 more)

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.16
Nodes (18): blockIssues(), BlockSummary, buildCampaigns(), buildName(), Campaign, campaignCountForBlock(), distributeKeywords(), shuffle() (+10 more)

### Community 77 - "page.tsx"
Cohesion: 0.09
Nodes (49): ActivePlan(), formatWhen(), parseMoney(), PlansMini(), PriceListDetail(), ProfitFigures(), ProfitTile(), RangeEditor() (+41 more)

### Community 78 - "devDependencies"
Cohesion: 0.15
Nodes (13): devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, tsx, @types/bcryptjs, @types/mailparser (+5 more)

### Community 79 - "price-change-plans.ts"
Cohesion: 0.24
Nodes (9): fromForm(), LANG_KEYS, Save, Section, STEP_FIELDS, StepEditDialog(), StepForm, toForm() (+1 more)

### Community 80 - "fba-fee-calculator.ts"
Cohesion: 0.27
Nodes (10): Avatar(), AVATAR_COLORS, avatarColor(), formatThreadDate(), MessageBody(), recipientsLine(), splitQuoted(), ThreadView() (+2 more)

### Community 81 - "restoreMailImpl"
Cohesion: 0.24
Nodes (10): connectionErrorMessage(), findTrashMailbox(), folderPath(), requireInboxAccess(), restoreMailImpl(), restoreTitanEmail(), restoreYahooEmail(), trashMailImpl() (+2 more)

### Community 82 - "package.json"
Cohesion: 0.22
Nodes (8): name, private, scripts, build, dev, lint, start, version

### Community 83 - "nav.tsx"
Cohesion: 0.43
Nodes (5): GET(), buildDailyCapExport(), CHANGE_FILL, DailyCapExportRow, to12Hour()

### Community 84 - "devDependencies"
Cohesion: 0.11
Nodes (27): inter, metadata, RootLayout(), LoginPage(), OrgChartPage(), CORE_VALUES, CoreValue, CoreValues() (+19 more)

### Community 87 - "canManageProfiles"
Cohesion: 0.35
Nodes (10): ALLOWED_STYLE_PROPS, ALLOWED_TAGS, decodeEntities(), emailHtmlToText(), escapeHtml(), sanitizeAttrs(), sanitizeEmailHtml(), sanitizeStyle() (+2 more)

### Community 88 - "package.json"
Cohesion: 0.13
Nodes (23): daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice(), HistoryTable(), NewBulkPricePlanSheet(), NewPricePlanSheet(), nextStepPrice() (+15 more)

### Community 90 - "canManageProfiles"
Cohesion: 0.09
Nodes (41): accessSummary(), EMPTY_ACCESS, ManageUsersPage(), StaffMember, PriceListPage(), changeOwnPassword(), createStaffMember(), deleteStaffMember() (+33 more)

### Community 91 - "listing-table.tsx"
Cohesion: 0.11
Nodes (34): FeedbackPage(), CategoryPill(), DATE_TIME, FeedbackList(), FeedbackRow(), StatusFilter, FeedbackWidget(), listeners (+26 more)

### Community 92 - "session.ts"
Cohesion: 0.22
Nodes (13): POST(), POST(), sendBroadcast(), setLocaleCookie(), toRole(), clearSessionCookie(), getSecretKey(), SessionPayload (+5 more)

## Knowledge Gaps
- **404 isolated node(s):** `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem` (+399 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `calendar.ts`, `Sponsored Brands Upload - Campaign Data`, `PPC Schedule AI Import`, `utils.ts`, `Root Layout`, `sp-api.ts`, `page.tsx`, `build.ts`, `tabs.tsx`, `page-header.tsx`, `skeleton.tsx`, `fba-fee-tracker.ts`, `fba-fee-calculator.ts`, `fba-fee-calculator.ts`, `session.ts`, `fba-fee-tracker-constants.ts`, `nav.ts`, `marketplaces.ts`, `page.tsx`, `build.ts`, `dashboard-access-grid.tsx`, `marketplaces.ts`, `alert-change.tsx`, `layout.tsx`, `listing-score.ts`, `nav.tsx`, `page-header.tsx`, `session.ts`, `page.tsx`, `fba-fee-calculator.ts`, `package.json`, `canManageProfiles`, `listing-table.tsx`?**
  _High betweenness centrality (0.141) - this node is a cross-community bridge._
- **Why does `getSession()` connect `Auth & Staff Management` to `calendar.ts`, `PPC Schedule AI Import`, `monday.com Dashboards — Comprehensive Reference`, `Sponsored Brands Bulk XLSX Builder`, `Root Layout`, `sp-api.ts`, `projects.ts`, `page.tsx`, `build.ts`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `server.ts`, `getStaffDirectory`, `session.ts`, `page.tsx`, `fba-fee-tracker-constants.ts`, `marketplaces.ts`, `page.tsx`, `layout.tsx`, `listing-score.ts`, `staff-drilldown.tsx`, `nav.tsx`, `pricing-update.ts`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page-header.tsx`, `page.tsx`, `restoreMailImpl`, `nav.tsx`, `canManageProfiles`, `listing-table.tsx`, `session.ts`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `Sponsored Brands Bulk XLSX Builder` to `calendar.ts`, `PPC Top-Up Automation`, `Auth & Staff Management`, `PPC Schedule AI Import`, `monday.com Dashboards — Comprehensive Reference`, `sp-api.ts`, `page.tsx`, `build.ts`, `projects.ts`, `fba-fee-calculator.ts`, `session.ts`, `fba-fee-tracker-constants.ts`, `marketplaces.ts`, `page.tsx`, `layout.tsx`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page.tsx`, `listing-table.tsx`, `session.ts`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **What connects `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY` to the rest of the system?**
  _407 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `calendar.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06298076923076923 - nodes in this community are weakly interconnected._
- **Should `Auth & Staff Management` be split into smaller, more focused modules?**
  _Cohesion score 0.14804964539007093 - nodes in this community are weakly interconnected._
- **Should `Package Dependencies (package.json)` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._