# Graph Report - LaLaGreen-Automation-Portal  (2026-12-03)

## Corpus Check
- 275 files · ~225,798 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2205 nodes · 7405 edges · 88 communities (61 shown, 27 thin omitted)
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
- price-change-plans.ts
- fba-fee-calculator.ts
- nav.tsx
- devDependencies
- vercel.json
- canManageProfiles
- package.json
- canManageProfiles
- listing-table.tsx
- session.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 244 edges
2. `createServiceClient()` - 167 edges
3. `getSession()` - 143 edges
4. `useT()` - 107 edges
5. `createClient()` - 99 edges
6. `requireItemEdit()` - 62 edges
7. `assertItemAccess()` - 52 edges
8. `useCanEdit()` - 49 edges
9. `Button()` - 47 edges
10. `getT()` - 37 edges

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

## Communities (88 total, 27 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.16
Nodes (21): buildRows(), DimsDiff(), dimsText(), FbaFeeTrackerView(), Filter, money(), num(), pct() (+13 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.08
Nodes (65): GET(), AcosScheduleCard(), isManualTopUpFuture(), LiveProjectionCard(), nextUpcomingSlot(), relativeDayLabel(), statusBadgeClass(), PpcTopUpCharts() (+57 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.05
Nodes (139): DayTasksDialog(), DayView(), DeleteScopeDialog(), ManageAccessDialog(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS (+131 more)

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
Cohesion: 0.06
Nodes (81): AdsBulkGeneratorPage(), PartnersView(), withField(), compareProfileTasks(), StaffProfileView(), createBrand(), createKeywordTheme(), createVideoAsset() (+73 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.10
Nodes (18): PlaceholderPage(), adsBulkGenerator, advertisements, BASE_PATHS, bulkCampaignUpload, defineNavItem(), finance, goalVsPerformance (+10 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.13
Nodes (29): marketplace, asNumber(), callSpApi(), callSpApiJson(), chunk(), credentialsFor(), extractFeaturedPricing(), extractOfferPrice() (+21 more)

### Community 10 - "utils.ts"
Cohesion: 0.08
Nodes (41): WorkflowDiagram(), DeleteFileDialog(), StepEditDialog(), TeamEditDialog(), toForm(), UploadDialog(), EditStepButton(), FileList() (+33 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.06
Nodes (28): completionIssues(), FILE_KINDS, PACK_STRUCTURE_LABELS, PACK_STRUCTURES, PackStructure, present(), PROGRESS_LABELS, QUOTE_FIELD_COLUMNS (+20 more)

### Community 13 - "Root Layout"
Cohesion: 0.09
Nodes (26): MarketplaceOptions(), formatPrice(), MasterListPage(), matchesRegion(), PullFromAmazonSheet(), PullResult, RegionFilter, RegionPicker() (+18 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.05
Nodes (42): Adding a Layer-1 group, Adding a new staff member, Adding a page to an existing group, Adding an API route, Ads Bulk Generator tables, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Architecture, Auth System (+34 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.06
Nodes (71): AccessRow(), LanguageCard(), PasswordField(), SettingsPage(), JobRoleEditor(), DashboardLink(), FeedbackList(), FIXED_PAGES (+63 more)

### Community 25 - "projects.ts"
Cohesion: 0.13
Nodes (28): budgetFor(), POST(), AD_GROUP_MEDIA, AD_MEDIA, AdsCountry, adsHeaders(), adsPost(), AdsProfile (+20 more)

### Community 26 - "page.tsx"
Cohesion: 0.09
Nodes (31): FeeBreakdownBody(), money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPE_CURRENCY, SCOPES (+23 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 41 - "build.ts"
Cohesion: 0.11
Nodes (32): GET(), changeLine(), dayLabel(), NotificationText, timeText(), timeValue(), useDayLabel(), useNotificationText() (+24 more)

### Community 42 - "projects.ts"
Cohesion: 0.11
Nodes (23): PortalLayout(), Sidebar(), Topbar(), NavGroup, ALL_ITEM_IDS, NO_VIEW_ONLY, resolveAll(), ACCESS_LEVELS (+15 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.14
Nodes (25): foldKey(), foldListeners, initials(), isActive(), memoryPins, NavGroupSection(), NavLeaf(), parseFolds() (+17 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.07
Nodes (48): addInto(), emptyTotals(), FeeBreakdown, FeeBreakdownFamily, FeeBreakdownType, FeeRow, getFeeBreakdown(), getProfitOverview() (+40 more)

### Community 45 - "mail.ts"
Cohesion: 0.09
Nodes (35): RFC-5322, buildRawMessage(), cachedFetchMessages(), CRLF, dedupeAddresses(), encodeHeaderText(), extractText(), fetchMessages() (+27 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.08
Nodes (40): AMOUNT_HINTS, analyzeScheduleImport(), ColumnDetectSchema, ColumnMapping, COUNTRY_ALIASES, COUNTRY_HINTS, detectColumnBlocks(), detectColumnsWithAi() (+32 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.12
Nodes (37): SCOPE_OPTIONS, WEEKDAY_FULL, WEEKDAY_SHORT, PingButton(), PingCandidate, PingResult, announceNotificationsChanged(), fromForm() (+29 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.16
Nodes (17): Banded, expectedFbaFee(), FeeInput, fromRows(), incremental(), IncrementalRate, priceBandOf(), RateTables (+9 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.32
Nodes (6): PriceListPage(), FeedbackPage(), listFeedback(), feedback, priceList, getItemAccess()

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.05
Nodes (89): inter, metadata, EventLine(), PageGuideDialog(), PageHeader(), HistoryList(), LevelBadge(), NewBadge() (+81 more)

### Community 51 - "server.ts"
Cohesion: 0.13
Nodes (23): IncomingCampaign, BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow(), MATCH_LABEL (+15 more)

### Community 52 - "permissions.ts"
Cohesion: 0.08
Nodes (29): GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout(), SponsoredBrandsUploadLayout() (+21 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.29
Nodes (7): FeeAlert, ALERT_CAUSES, ALERT_KIND_LABELS, ALERT_KINDS, ALERT_STATUS_LABELS, AlertCause, AlertKind

### Community 54 - "getStaffDirectory"
Cohesion: 0.13
Nodes (27): cachedRecentEnvelopes(), connectionErrorMessage(), dropPooled(), findSentMailbox(), findTrashMailbox(), folderPath(), getMailThreadImpl(), getRepliedUidsImpl() (+19 more)

### Community 56 - "session.ts"
Cohesion: 0.16
Nodes (14): SkillsOverviewPage(), BroadcastCandidate, UpcomingEvent, UpcomingTask, PageGuideButton(), getPageGuide(), normalizePath(), PageGuide (+6 more)

### Community 57 - "page.tsx"
Cohesion: 0.39
Nodes (6): sendAiChatMessage(), ChatMessage, generateAssistantReply(), chatToolDefinitions, runChatTool(), SUBGROUP_LABELS

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.07
Nodes (59): DashboardPage(), AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey() (+51 more)

### Community 59 - "page-header.tsx"
Cohesion: 0.08
Nodes (44): BrandLibrarySection(), CalendarSidebar(), CategoryPill(), useCanEdit(), BroadcastButton(), PartnerGrid(), pricesHref(), Row (+36 more)

### Community 60 - "nav.ts"
Cohesion: 0.08
Nodes (44): ActionResult, BrandLibraryItem, PpcTopUpPage(), toNumericAmount(), daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice() (+36 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.05
Nodes (90): BANDS, compareRows(), Filter, imagesMissing(), ListingScoreView(), OPPORTUNITIES, Row, SORT_VALUE (+82 more)

### Community 62 - "page.tsx"
Cohesion: 0.12
Nodes (33): addProductPrice(), cleanDetails(), cleanPrice(), deleteProductPrice(), getPriceForSku(), importProductPrices(), listFactories(), listProductPrices() (+25 more)

### Community 63 - "build.ts"
Cohesion: 0.32
Nodes (3): ChatPanel(), markdownComponents, Skeleton()

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.15
Nodes (20): AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts, parseLayout(), readLayout() (+12 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.09
Nodes (36): distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), Step, Block, BlockMode (+28 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.18
Nodes (19): BulkDimsResult, bulkUpdateTrueDims(), daysBefore(), DimsInput, DimsJson, FbaFeeOverview, getFbaFeeOverview(), getSkuFeeHistory() (+11 more)

### Community 70 - "nav.tsx"
Cohesion: 0.17
Nodes (19): Row, AsinBsrHistory, BsrAlert, BsrSnapshot, BsrSyncRun, daysBefore(), getAsinBsrHistory(), getTrendsOverview() (+11 more)

### Community 71 - "pricing-update.ts"
Cohesion: 0.10
Nodes (31): workflowAccess(), GET(), POST(), POST(), BrandRow, IncomingCampaign, ResolveErr, resolveMarketplace() (+23 more)

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.60
Nodes (3): fetchSkuDetail(), fetchSkuPricing(), requireStaff()

### Community 74 - "page-header.tsx"
Cohesion: 0.15
Nodes (18): CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, threadKey(), viewKey(), listMailAccounts() (+10 more)

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.15
Nodes (19): blockIssues(), BlockSummary, buildCampaigns(), buildName(), Campaign, campaignCountForBlock(), distributeKeywords(), shuffle() (+11 more)

### Community 77 - "page.tsx"
Cohesion: 0.10
Nodes (48): ActivePlan(), formatWhen(), parseMoney(), PlansMini(), PriceListDetail(), ProfitFigures(), ProfitTile(), RangeEditor() (+40 more)

### Community 79 - "price-change-plans.ts"
Cohesion: 0.33
Nodes (10): applyManualStep(), cancelPricePlans(), createBulkPricePlans(), createPricePlan(), listPricePlans(), PriceType, requirePageEdit(), requirePlanAccess() (+2 more)

### Community 80 - "fba-fee-calculator.ts"
Cohesion: 0.27
Nodes (10): Avatar(), AVATAR_COLORS, avatarColor(), formatThreadDate(), MessageBody(), recipientsLine(), splitQuoted(), ThreadView() (+2 more)

### Community 83 - "nav.tsx"
Cohesion: 0.47
Nodes (4): InsertionPlan, naturalCompare(), planInsertions(), skuPrefix()

### Community 84 - "devDependencies"
Cohesion: 0.13
Nodes (22): POST(), RootLayout(), LoginPage(), OrgChartPage(), CORE_VALUES, CoreValue, CoreValues(), en (+14 more)

### Community 87 - "canManageProfiles"
Cohesion: 0.35
Nodes (10): ALLOWED_STYLE_PROPS, ALLOWED_TAGS, decodeEntities(), emailHtmlToText(), escapeHtml(), sanitizeAttrs(), sanitizeEmailHtml(), sanitizeStyle() (+2 more)

### Community 88 - "package.json"
Cohesion: 0.17
Nodes (27): addRegionsTo(), addSkus(), addSkusGrouped(), ColumnDetectSchema, ColumnMapping, deleteSku(), detectColumnHeuristically(), detectColumnWithAi() (+19 more)

### Community 90 - "canManageProfiles"
Cohesion: 0.16
Nodes (26): accessSummary(), EMPTY_ACCESS, ManageUsersPage(), StaffMember, DirectoryEntry, TeamPage(), changeOwnPassword(), createStaffMember() (+18 more)

### Community 91 - "listing-table.tsx"
Cohesion: 0.15
Nodes (23): FeedbackRow(), FeedbackWidget(), listeners, readHidden(), subscribe(), writeHidden(), addFeedbackNote(), cleanNote() (+15 more)

### Community 92 - "session.ts"
Cohesion: 0.23
Nodes (11): POST(), POST(), toLocale(), setLocaleCookie(), clearSessionCookie(), getSecretKey(), setSessionCookie(), signSession() (+3 more)

## Knowledge Gaps
- **418 isolated node(s):** `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem` (+413 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `calendar.ts`, `Auth & Staff Management`, `Sponsored Brands Upload - Campaign Data`, `PPC Schedule AI Import`, `utils.ts`, `sp-api.ts`, `page.tsx`, `build.ts`, `projects.ts`, `tabs.tsx`, `skeleton.tsx`, `fba-fee-calculator.ts`, `session.ts`, `fba-fee-tracker-constants.ts`, `nav.ts`, `marketplaces.ts`, `build.ts`, `dashboard-access-grid.tsx`, `marketplaces.ts`, `page-header.tsx`, `page.tsx`, `fba-fee-calculator.ts`, `canManageProfiles`, `listing-table.tsx`?**
  _High betweenness centrality (0.132) - this node is a cross-community bridge._
- **Why does `getSession()` connect `Auth & Staff Management` to `PPC Top-Up Automation`, `PPC Schedule AI Import`, `sp-api.ts`, `projects.ts`, `build.ts`, `projects.ts`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `server.ts`, `getStaffDirectory`, `session.ts`, `page.tsx`, `fba-fee-tracker-constants.ts`, `marketplaces.ts`, `page.tsx`, `alert-change.tsx`, `nav.tsx`, `pricing-update.ts`, `fba-fee-tracker-view.tsx`, `page-header.tsx`, `page.tsx`, `price-change-plans.ts`, `package.json`, `canManageProfiles`, `listing-table.tsx`, `session.ts`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `PPC Schedule AI Import` to `PPC Top-Up Automation`, `Auth & Staff Management`, `sp-api.ts`, `build.ts`, `page-header.tsx`, `product-block.tsx`, `fba-fee-calculator.ts`, `session.ts`, `fba-fee-tracker-constants.ts`, `marketplaces.ts`, `page.tsx`, `alert-change.tsx`, `nav.tsx`, `pricing-update.ts`, `page.tsx`, `price-change-plans.ts`, `devDependencies`, `package.json`, `listing-table.tsx`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **What connects `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY` to the rest of the system?**
  _421 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `PPC Top-Up Automation` be split into smaller, more focused modules?**
  _Cohesion score 0.07589781562384303 - nodes in this community are weakly interconnected._
- **Should `Auth & Staff Management` be split into smaller, more focused modules?**
  _Cohesion score 0.050272308336824466 - nodes in this community are weakly interconnected._
- **Should `Package Dependencies (package.json)` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._