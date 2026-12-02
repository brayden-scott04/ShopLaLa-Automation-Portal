# Graph Report - LaLaGreen-Automation-Portal  (2026-12-03)

## Corpus Check
- 266 files · ~218,065 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2114 nodes · 7066 edges · 90 communities (68 shown, 22 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.52)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ccaab5ca`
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
- listing-sheet.tsx
- price-change-plans.ts
- fba-fee-calculator.ts
- page.tsx
- staff-profile.ts
- nav.tsx
- devDependencies
- vercel.json
- canManageProfiles
- package.json
- canManageProfiles
- listing-table.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 234 edges
2. `createServiceClient()` - 167 edges
3. `getSession()` - 139 edges
4. `useT()` - 97 edges
5. `createClient()` - 97 edges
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

## Communities (90 total, 22 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.09
Nodes (41): buildRows(), DimsDiff(), dimsText(), FbaFeeTrackerView(), Filter, money(), num(), pct() (+33 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.05
Nodes (101): GET(), AcosScheduleCard(), isManualTopUpFuture(), LiveProjectionCard(), nextUpcomingSlot(), PpcTopUpPage(), relativeDayLabel(), statusBadgeClass() (+93 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.15
Nodes (29): DayTasksDialog(), DayView(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS, formatDate(), Result (+21 more)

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
Cohesion: 0.18
Nodes (27): createBrand(), createKeywordTheme(), createVideoAsset(), deleteBrand(), deleteKeywordTheme(), deleteKeywordThemes(), deletePreset(), deleteProduct() (+19 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.05
Nodes (34): PriceListPage(), FeedbackPage(), AccessItem, ViewOnlyBadge(), PageGuideButton(), PageHeader(), PlaceholderPage(), advertisements (+26 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.14
Nodes (28): marketplace, asNumber(), callSpApi(), callSpApiJson(), chunk(), credentialsFor(), extractFeaturedPricing(), extractOfferPrice() (+20 more)

### Community 10 - "utils.ts"
Cohesion: 0.10
Nodes (38): WorkflowDiagram(), DeleteFileDialog(), StepEditDialog(), TeamEditDialog(), toForm(), UploadDialog(), EditStepButton(), FileList() (+30 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.09
Nodes (30): AlertActions(), AlertChange(), asImages(), asStrings(), BulletDiff(), imageId(), ImageRow(), norm() (+22 more)

### Community 13 - "Root Layout"
Cohesion: 0.09
Nodes (27): ActionResult, BrandLibraryItem, MarketplaceOptions(), formatPrice(), MasterListPage(), matchesRegion(), PullFromAmazonSheet(), PullResult (+19 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.05
Nodes (42): Adding a Layer-1 group, Adding a new staff member, Adding a page to an existing group, Adding an API route, Ads Bulk Generator tables, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Architecture, Auth System (+34 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.08
Nodes (54): OrgChartPage(), AccountSelect(), DepartmentDialog(), KIND_LABELS, knownLocations(), LabelsDialog(), NodeDialog(), PeopleDialog() (+46 more)

### Community 25 - "projects.ts"
Cohesion: 0.13
Nodes (29): resolveMarketplace(), budgetFor(), POST(), AD_GROUP_MEDIA, AD_MEDIA, AdsCountry, adsHeaders(), adsPost() (+21 more)

### Community 26 - "page.tsx"
Cohesion: 0.13
Nodes (23): daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice(), HistoryTable(), NewBulkPricePlanSheet(), NewPricePlanSheet(), nextStepPrice() (+15 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 41 - "build.ts"
Cohesion: 0.17
Nodes (22): EventLine(), changeLine(), dayLabel(), NotificationText, timeText(), timeValue(), useDayLabel(), useNotificationText() (+14 more)

### Community 42 - "projects.ts"
Cohesion: 0.15
Nodes (28): CalendarPage(), isViewMode(), monthAnchor(), rangeFor(), VIEW_OPTIONS, ViewMode, createCalendar(), getAccessibleCalendarMap() (+20 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.14
Nodes (25): foldKey(), foldListeners, initials(), isActive(), memoryPins, NavGroupSection(), NavLeaf(), parseFolds() (+17 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.07
Nodes (59): FeeBreakdownBody(), money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPE_CURRENCY, SCOPES (+51 more)

### Community 45 - "mail.ts"
Cohesion: 0.09
Nodes (31): RFC-5322, buildRawMessage(), CRLF, dedupeAddresses(), encodeHeaderText(), extractText(), fetchMessages(), findTextPart() (+23 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.07
Nodes (46): POST(), POST(), analyzeBulkPriceImport(), ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedPriceImportSheet (+38 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.13
Nodes (32): DeleteScopeDialog(), SCOPE_OPTIONS, NameCalendarDialog(), PingButton(), PingCandidate, PingResult, announceNotificationsChanged(), markdownComponents (+24 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.13
Nodes (24): PartnersView(), withField(), cleanShortName(), createPartner(), deletePartner(), friendlyError(), listPartners(), movePartner() (+16 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.19
Nodes (24): toResult(), TaskFormDialog(), WEEKDAY_FULL, WEEKDAY_SHORT, TaskInput, TaskUpdate, MONTH_WEEK_OPTIONS, RepeatRule (+16 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.08
Nodes (31): STEPS, WizardStep, AlertRankCell(), AsinDetail(), buildRows(), CategoryRank, Delta(), Filter (+23 more)

### Community 51 - "server.ts"
Cohesion: 0.13
Nodes (23): IncomingCampaign, BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow(), MATCH_LABEL (+15 more)

### Community 52 - "permissions.ts"
Cohesion: 0.06
Nodes (45): GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout(), SponsoredBrandsUploadLayout() (+37 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.16
Nodes (39): AccessibleCalendar, AccessResult, assertAssigneesAllowed(), CalendarSummary, copyTaskToDates(), createTask(), deleteOccurrences(), deleteTask() (+31 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.15
Nodes (22): cachedFetchMessages(), cachedRecentEnvelopes(), dropPooled(), findSentMailbox(), getMailMessageImpl(), getMailThreadImpl(), getRepliedUidsImpl(), getTitanEmail() (+14 more)

### Community 56 - "session.ts"
Cohesion: 0.16
Nodes (29): LoginPage(), DashboardPage(), ManageAccessDialog(), sendBroadcast(), addCalendarMember(), addCalendarMembers(), CalendarMember, deleteCalendar() (+21 more)

### Community 57 - "page.tsx"
Cohesion: 0.33
Nodes (7): sendAiChatMessage(), ChatMessage, generateAssistantReply(), chatToolDefinitions, runChatTool(), NAV_GROUPS, SUBGROUP_LABELS

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.18
Nodes (25): addTaskUpdate(), AssigneeDiff, AssigneeRow, assigneesFor(), createTrackedTask(), deleteTrackedTask(), editTaskUpdate(), insertUpdate() (+17 more)

### Community 59 - "page-header.tsx"
Cohesion: 0.07
Nodes (46): BrandLibrarySection(), CalendarSidebar(), BrandsSection(), CategoryPill(), FeedbackList(), useCanEdit(), PartnerGrid(), pricesHref() (+38 more)

### Community 60 - "nav.ts"
Cohesion: 0.06
Nodes (63): distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), Block, BlockMode, newBlock() (+55 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.15
Nodes (27): BANDS, compareRows(), Filter, imagesMissing(), ListingScoreView(), OPPORTUNITIES, SORT_VALUE, ViewMode (+19 more)

### Community 62 - "page.tsx"
Cohesion: 0.12
Nodes (32): addProductPrice(), cleanDetails(), cleanPrice(), deleteProductPrice(), importProductPrices(), listFactories(), listProductPrices(), NUMERIC_DETAILS (+24 more)

### Community 63 - "build.ts"
Cohesion: 0.16
Nodes (17): Banded, expectedFbaFee(), FeeInput, fromRows(), incremental(), IncrementalRate, priceBandOf(), RateTables (+9 more)

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.09
Nodes (33): AccessRow(), accessSummary(), ManageUsersPage(), LanguageCard(), PasswordField(), DashboardAccessGrid(), Layout, layoutKey() (+25 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.23
Nodes (19): AdsBulkGeneratorPage(), Step, BrandLogo, createBrandLogo(), createStoreUrl(), deleteBrandLogo(), deletePdpPreset(), deleteStoreUrl() (+11 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.18
Nodes (18): bulkImportListingNotes(), getListingDetail(), getListingScoreOverview(), ListingNotesInput, ListingScoreOverview, NOTE_COLUMN_LABELS, NoteColumn, noteColumnFor() (+10 more)

### Community 67 - "layout.tsx"
Cohesion: 0.13
Nodes (25): AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip() (+17 more)

### Community 68 - "listing-score.ts"
Cohesion: 0.17
Nodes (14): Row, Align, BulletRatio(), Count(), ListingTableRow, Ratio(), SortState, Th() (+6 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.50
Nodes (3): PortalLayout(), Sidebar(), Topbar()

### Community 70 - "nav.tsx"
Cohesion: 0.12
Nodes (26): Row, FeeAlert, AsinBsrHistory, BsrAlert, BsrSnapshot, BsrSyncRun, daysBefore(), getAsinBsrHistory() (+18 more)

### Community 71 - "pricing-update.ts"
Cohesion: 0.17
Nodes (16): POST(), BrandRow, IncomingCampaign, ResolveErr, ResolveOk, BaseCampaignInput, budgetFor(), buildSponsoredBrandsBulk() (+8 more)

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.20
Nodes (9): fetchSkuDetail(), fetchSkuPricing(), requireStaff(), MARKETPLACE_CODES, MARKETPLACE_IDS, MarketplaceCode, Region, REGION_HOSTS (+1 more)

### Community 73 - "task-form-dialog.tsx"
Cohesion: 0.22
Nodes (7): BroadcastButton(), BroadcastCandidate, PriorityChip(), UpcomingEvent, UpcomingTask, calendar, tasks

### Community 74 - "page-header.tsx"
Cohesion: 0.16
Nodes (17): CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, threadKey(), viewKey(), listMailAccounts() (+9 more)

### Community 75 - "session.ts"
Cohesion: 0.17
Nodes (18): workflowAccess(), GET(), POST(), POST(), deleteWorkflowFile(), getWorkflow(), requireEditor(), requireViewer() (+10 more)

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.24
Nodes (10): connectionErrorMessage(), findTrashMailbox(), folderPath(), requireInboxAccess(), restoreMailImpl(), restoreTitanEmail(), restoreYahooEmail(), trashMailImpl() (+2 more)

### Community 77 - "page.tsx"
Cohesion: 0.10
Nodes (48): ActivePlan(), formatWhen(), parseMoney(), PlansMini(), PriceListDetail(), ProfitFigures(), ProfitTile(), RangeEditor() (+40 more)

### Community 78 - "listing-sheet.tsx"
Cohesion: 0.43
Nodes (6): listeners, memory, readRaw(), subscribe(), usePersistedState(), writeRaw()

### Community 79 - "price-change-plans.ts"
Cohesion: 0.33
Nodes (10): applyManualStep(), cancelPricePlans(), createBulkPricePlans(), createPricePlan(), listPricePlans(), PriceType, requirePageEdit(), requirePlanAccess() (+2 more)

### Community 80 - "fba-fee-calculator.ts"
Cohesion: 0.27
Nodes (10): Avatar(), AVATAR_COLORS, avatarColor(), formatThreadDate(), MessageBody(), recipientsLine(), splitQuoted(), ThreadView() (+2 more)

### Community 81 - "page.tsx"
Cohesion: 0.22
Nodes (14): GET(), countUnread(), getUnreadNotificationCount(), listNotifications(), markAllNotificationsRead(), markNotificationRead(), Row, toNotification() (+6 more)

### Community 82 - "staff-profile.ts"
Cohesion: 0.18
Nodes (21): StaffDrilldown(), Tab, compareProfileTasks(), StaffProfileView(), addFunctionalManager(), addTeamMember(), createTeam(), friendlyError() (+13 more)

### Community 83 - "nav.tsx"
Cohesion: 0.47
Nodes (4): InsertionPlan, naturalCompare(), planInsertions(), skuPrefix()

### Community 84 - "devDependencies"
Cohesion: 0.11
Nodes (24): inter, metadata, RootLayout(), CORE_VALUES, CoreValue, CoreValues(), I18nContext, I18nProvider() (+16 more)

### Community 87 - "canManageProfiles"
Cohesion: 0.35
Nodes (10): ALLOWED_STYLE_PROPS, ALLOWED_TAGS, decodeEntities(), emailHtmlToText(), escapeHtml(), sanitizeAttrs(), sanitizeEmailHtml(), sanitizeStyle() (+2 more)

### Community 88 - "package.json"
Cohesion: 0.15
Nodes (30): RegionPicker(), RegionTag(), addRegionsTo(), addSkus(), addSkusGrouped(), ColumnDetectSchema, ColumnMapping, deleteSku() (+22 more)

### Community 90 - "canManageProfiles"
Cohesion: 0.16
Nodes (24): EMPTY_ACCESS, StaffMember, SettingsPage(), DirectoryEntry, JobRoleEditor(), TeamPage(), changeOwnPassword(), createStaffMember() (+16 more)

### Community 91 - "listing-table.tsx"
Cohesion: 0.14
Nodes (25): FeedbackWidget(), listeners, readHidden(), subscribe(), writeHidden(), addFeedbackNote(), cleanNote(), deleteFeedback() (+17 more)

## Knowledge Gaps
- **391 isolated node(s):** `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem` (+386 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `calendar.ts`, `PPC Top-Up Automation`, `Auth & Staff Management`, `Sponsored Brands Upload - Campaign Data`, `product-block.tsx`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `Root Layout`, `sp-api.ts`, `page.tsx`, `build.ts`, `tabs.tsx`, `page-header.tsx`, `skeleton.tsx`, `fba-fee-tracker.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `nav.ts`, `marketplaces.ts`, `dashboard-access-grid.tsx`, `layout.tsx`, `listing-score.ts`, `staff-drilldown.tsx`, `task-form-dialog.tsx`, `page-header.tsx`, `page.tsx`, `fba-fee-calculator.ts`, `staff-profile.ts`, `canManageProfiles`, `listing-table.tsx`?**
  _High betweenness centrality (0.144) - this node is a cross-community bridge._
- **Why does `getSession()` connect `session.ts` to `calendar.ts`, `PPC Top-Up Automation`, `PPC Schedule AI Import`, `sp-api.ts`, `projects.ts`, `projects.ts`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `fba-fee-tracker.ts`, `server.ts`, `permissions.ts`, `fba-fee-calculator.ts`, `getStaffDirectory`, `page.tsx`, `fba-fee-tracker-constants.ts`, `page.tsx`, `marketplaces.ts`, `alert-change.tsx`, `layout.tsx`, `staff-drilldown.tsx`, `nav.tsx`, `pricing-update.ts`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page-header.tsx`, `session.ts`, `task-form-dialog.tsx`, `page.tsx`, `price-change-plans.ts`, `page.tsx`, `staff-profile.ts`, `package.json`, `canManageProfiles`, `listing-table.tsx`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `PPC Schedule AI Import` to `calendar.ts`, `PPC Top-Up Automation`, `sp-api.ts`, `projects.ts`, `page-header.tsx`, `buildVideoBulk.ts`, `fba-fee-tracker.ts`, `fba-fee-calculator.ts`, `session.ts`, `fba-fee-tracker-constants.ts`, `page.tsx`, `marketplaces.ts`, `alert-change.tsx`, `layout.tsx`, `nav.tsx`, `session.ts`, `page.tsx`, `price-change-plans.ts`, `page.tsx`, `staff-profile.ts`, `package.json`, `listing-table.tsx`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **What connects `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY` to the rest of the system?**
  _394 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `calendar.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09393939393939393 - nodes in this community are weakly interconnected._
- **Should `PPC Top-Up Automation` be split into smaller, more focused modules?**
  _Cohesion score 0.05041286397218601 - nodes in this community are weakly interconnected._
- **Should `Auth & Staff Management` be split into smaller, more focused modules?**
  _Cohesion score 0.14564564564564564 - nodes in this community are weakly interconnected._