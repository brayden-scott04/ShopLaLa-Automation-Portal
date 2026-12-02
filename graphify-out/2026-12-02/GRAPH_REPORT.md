# Graph Report - LaLaGreen-Automation-Portal  (2026-12-01)

## Corpus Check
- 259 files · ~213,662 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2067 nodes · 6879 edges · 90 communities (68 shown, 22 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 22 edges (avg confidence: 0.53)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `47d4e7a3`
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
- fba-fee-calculator.ts
- page.tsx
- staff-profile.ts
- devDependencies
- vercel.json
- canManageProfiles
- package.json
- fba-fee-tracker-constants.ts
- canManageProfiles
- listing-table.tsx
- page.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 227 edges
2. `createServiceClient()` - 159 edges
3. `getSession()` - 133 edges
4. `createClient()` - 97 edges
5. `useT()` - 88 edges
6. `requireItemEdit()` - 57 edges
7. `assertItemAccess()` - 50 edges
8. `useCanEdit()` - 45 edges
9. `Button()` - 45 edges
10. `getT()` - 34 edges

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
Cohesion: 0.06
Nodes (61): buildRows(), DimsDiff(), dimsText(), FbaFeeTrackerView(), Filter, money(), num(), pct() (+53 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.06
Nodes (80): GET(), AcosScheduleCard(), isManualTopUpFuture(), LiveProjectionCard(), nextUpcomingSlot(), relativeDayLabel(), statusBadgeClass(), PpcTopUpCharts() (+72 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.25
Nodes (16): DayTasksDialog(), DayView(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS, TaskCard(), TaskFormDialog() (+8 more)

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
Nodes (80): AdsBulkGeneratorPage(), Step, CampaignProduct, createBrand(), createKeywordTheme(), createVideoAsset(), deleteBrand(), deleteKeywordTheme() (+72 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.06
Nodes (27): PriceListPage(), PlaceholderPage(), adsBulkGenerator, advertisements, BASE_PATHS, bulkCampaignUpload, defineNavItem(), fbaFeeTracker (+19 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.10
Nodes (33): marketplace, MARKETPLACE_CODES, MARKETPLACE_IDS, Region, REGION_HOSTS, REGION_LABELS, asNumber(), callSpApi() (+25 more)

### Community 10 - "utils.ts"
Cohesion: 0.10
Nodes (41): WorkflowDiagram(), FileList(), fill(), Segmented(), SopDialog(), StepPanel(), UploadTarget, WorkflowView() (+33 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.13
Nodes (37): AccessibleCalendar, AccessResult, assertAssigneesAllowed(), CalendarMember, createCalendar(), createTask(), deleteCalendar(), deleteOccurrences() (+29 more)

### Community 13 - "Root Layout"
Cohesion: 0.12
Nodes (22): distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), Block, BlockMode, newBlock() (+14 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.05
Nodes (41): Adding a Layer-1 group, Adding a new staff member, Adding a page to an existing group, Adding an API route, Ads Bulk Generator tables, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Architecture, Auth System (+33 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.07
Nodes (49): AccessRow(), LanguageCard(), PasswordField(), LoginForm(), PriorityChip(), DeleteFileDialog(), SaveFooter(), TeamEditDialog() (+41 more)

### Community 25 - "projects.ts"
Cohesion: 0.16
Nodes (21): AD_GROUP_MEDIA, AD_MEDIA, AdsCountry, adsHeaders(), adsPost(), AdsProfile, CAMPAIGN_MEDIA, createSbAdGroup() (+13 more)

### Community 26 - "page.tsx"
Cohesion: 0.13
Nodes (24): daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice(), HistoryTable(), MarketplaceOptions(), NewBulkPricePlanSheet(), NewPricePlanSheet() (+16 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 41 - "build.ts"
Cohesion: 0.18
Nodes (18): changeLine(), dayLabel(), NotificationText, timeText(), timeValue(), useDayLabel(), useNotificationText(), useRelativeTime() (+10 more)

### Community 42 - "projects.ts"
Cohesion: 0.09
Nodes (31): AlertActions(), AlertChange(), asImages(), asStrings(), BulletDiff(), imageId(), ImageRow(), norm() (+23 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.11
Nodes (30): PortalLayout(), DashboardLink(), foldKey(), foldListeners, initials(), isActive(), memoryPins, NavGroupSection() (+22 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.10
Nodes (33): FeeBreakdownBody(), addInto(), emptyTotals(), FeeBreakdown, FeeBreakdownFamily, FeeBreakdownType, FeeRow, getFeeBreakdown() (+25 more)

### Community 45 - "mail.ts"
Cohesion: 0.09
Nodes (35): RFC-5322, buildRawMessage(), cachedFetchMessages(), CRLF, dedupeAddresses(), encodeHeaderText(), extractText(), fetchMessages() (+27 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.18
Nodes (18): analyzeBulkPriceImport(), ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedPriceImportSheet, detectTargetColumnHeuristically(), extractRowsFromSheet() (+10 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.23
Nodes (20): SCOPE_OPTIONS, WEEKDAY_FULL, WEEKDAY_SHORT, PingButton(), PingCandidate, PingResult, announceNotificationsChanged(), markdownComponents (+12 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.12
Nodes (28): PartnerGrid(), PartnersView(), pricesHref(), Row, withField(), cleanShortName(), createPartner(), deletePartner() (+20 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.10
Nodes (32): money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPE_CURRENCY, SCOPES, sgtDate() (+24 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.10
Nodes (44): MasterListPage(), matchesRegion(), PullFromAmazonSheet(), PullResult, RegionFilter, RegionPicker(), RegionTag(), addRegionsTo() (+36 more)

### Community 51 - "server.ts"
Cohesion: 0.21
Nodes (13): IncomingCampaign, BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow(), MATCH_LABEL (+5 more)

### Community 52 - "permissions.ts"
Cohesion: 0.08
Nodes (26): GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout(), SponsoredBrandsUploadLayout() (+18 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.13
Nodes (43): CalendarSidebar(), DeleteScopeDialog(), NameCalendarDialog(), formatDate(), SearchResults(), Section(), toResult(), UpcomingPanel() (+35 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.13
Nodes (27): cachedRecentEnvelopes(), connectionErrorMessage(), dropPooled(), findSentMailbox(), findTrashMailbox(), folderPath(), getMailThreadImpl(), getRepliedUidsImpl() (+19 more)

### Community 56 - "session.ts"
Cohesion: 0.16
Nodes (16): ChatPanel(), markdownComponents, TaskFormDialogProps, TaskFormInner(), todayLocal(), CharCount(), formatWhen(), TaskUpdates() (+8 more)

### Community 57 - "page.tsx"
Cohesion: 0.33
Nodes (7): sendAiChatMessage(), ChatMessage, generateAssistantReply(), chatToolDefinitions, runChatTool(), NAV_GROUPS, SUBGROUP_LABELS

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.16
Nodes (15): Result, CalendarTask, TaskInput, TaskUpdate, FIXED_CALENDAR_COLORS, REPEAT_FREQS, RepeatFreq, RepeatRule (+7 more)

### Community 59 - "page-header.tsx"
Cohesion: 0.09
Nodes (31): BroadcastButton(), PageGuideButton(), AddSkillDialog(), LevelBadge(), LevelFilter, LevelPicker(), SummaryTile(), AlertDialogMedia() (+23 more)

### Community 60 - "nav.ts"
Cohesion: 0.09
Nodes (42): blockIssues(), BlockSummary, buildCampaigns(), buildName(), Campaign, campaignCountForBlock(), distributeKeywords(), shuffle() (+34 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.14
Nodes (27): BANDS, compareRows(), Filter, imagesMissing(), ListingScoreView(), OPPORTUNITIES, SORT_VALUE, ViewMode (+19 more)

### Community 62 - "page.tsx"
Cohesion: 0.10
Nodes (44): AddPriceDialog(), DetailSelect(), formatPercent(), ImportPricesSheet(), PriceCell(), PriceRow(), ProductsView(), addProductPrice() (+36 more)

### Community 63 - "build.ts"
Cohesion: 0.27
Nodes (3): ItemAccessContext, ViewOnlyBadge(), PageHeader()

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.14
Nodes (21): AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts, parseLayout(), readLayout() (+13 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.07
Nodes (48): POST(), POST(), AMOUNT_HINTS, analyzeScheduleImport(), ColumnDetectSchema, ColumnMapping, COUNTRY_ALIASES, COUNTRY_HINTS (+40 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.10
Nodes (25): BrandLibrarySection(), STEPS, WizardStep, AlertRankCell(), AsinDetail(), buildRows(), CategoryRank, Delta() (+17 more)

### Community 67 - "layout.tsx"
Cohesion: 0.14
Nodes (22): AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip() (+14 more)

### Community 68 - "listing-score.ts"
Cohesion: 0.32
Nodes (18): cleanText(), deleteOrgDepartment(), deleteOrgNode(), deleteOrgPerson(), moveOrgDepartment(), moveOrgNode(), personError(), requireEditor() (+10 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.10
Nodes (39): accessSummary(), EMPTY_ACCESS, ManageUsersPage(), StaffMember, SettingsPage(), DirectoryEntry, JobRoleEditor(), TeamPage() (+31 more)

### Community 70 - "nav.tsx"
Cohesion: 0.17
Nodes (19): Row, AsinBsrHistory, BsrAlert, BsrSnapshot, BsrSyncRun, daysBefore(), getAsinBsrHistory(), getTrendsOverview() (+11 more)

### Community 71 - "pricing-update.ts"
Cohesion: 0.25
Nodes (10): BaseCampaignInput, budgetFor(), buildSponsoredBrandsBulk(), CampaignInput, dedupeKeywords(), emptyRow(), HEADER, SHEET_NAME (+2 more)

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.27
Nodes (10): BrandProfile, budgetFor(), buildVideoBulk(), dedupeKeywords(), emptyRow(), HEADER, SHEET_NAME, toAmazonDate() (+2 more)

### Community 73 - "task-form-dialog.tsx"
Cohesion: 0.21
Nodes (14): workflowAccess(), GET(), POST(), POST(), BrandRow, IncomingCampaign, ResolveErr, resolveMarketplace() (+6 more)

### Community 74 - "page-header.tsx"
Cohesion: 0.15
Nodes (18): CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, threadKey(), viewKey(), listMailAccounts() (+10 more)

### Community 75 - "session.ts"
Cohesion: 0.43
Nodes (7): budgetFor(), POST(), getProfileId(), isUploadableCountry(), sleep(), UploadCampaign, UploadResult

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.19
Nodes (11): ActionResult, BrandLibraryItem, CardAction(), Sheet(), SheetClose(), SheetContent(), SheetDescription(), SheetFooter() (+3 more)

### Community 77 - "page.tsx"
Cohesion: 0.10
Nodes (45): ActivePlan(), formatWhen(), parseMoney(), PlansMini(), PriceListDetail(), ProfitFigures(), ProfitTile(), RangeEditor() (+37 more)

### Community 78 - "listing-sheet.tsx"
Cohesion: 0.43
Nodes (6): listeners, memory, readRaw(), subscribe(), usePersistedState(), writeRaw()

### Community 80 - "fba-fee-calculator.ts"
Cohesion: 0.27
Nodes (10): Avatar(), AVATAR_COLORS, avatarColor(), formatThreadDate(), MessageBody(), recipientsLine(), splitQuoted(), ThreadView() (+2 more)

### Community 81 - "page.tsx"
Cohesion: 0.15
Nodes (23): GET(), ICONS, NotificationsPanel(), parseCount(), parseList(), useNotifications(), usePoll(), useUnreadCount() (+15 more)

### Community 82 - "staff-profile.ts"
Cohesion: 0.23
Nodes (18): StaffDrilldown(), Tab, compareProfileTasks(), StaffProfileView(), addFunctionalManager(), addTeamMember(), createTeam(), friendlyError() (+10 more)

### Community 84 - "devDependencies"
Cohesion: 0.11
Nodes (26): POST(), inter, metadata, RootLayout(), LoginPage(), OrgChartPage(), CORE_VALUES, CoreValue (+18 more)

### Community 87 - "canManageProfiles"
Cohesion: 0.35
Nodes (10): ALLOWED_STYLE_PROPS, ALLOWED_TAGS, decodeEntities(), emailHtmlToText(), escapeHtml(), sanitizeAttrs(), sanitizeEmailHtml(), sanitizeStyle() (+2 more)

### Community 88 - "package.json"
Cohesion: 0.47
Nodes (4): InsertionPlan, naturalCompare(), planInsertions(), skuPrefix()

### Community 89 - "fba-fee-tracker-constants.ts"
Cohesion: 0.16
Nodes (19): bulkImportListingNotes(), BulkNotesResult, getListingDetail(), getListingScoreOverview(), ListingNotesInput, NOTE_COLUMN_LABELS, NoteColumn, noteColumnFor() (+11 more)

### Community 90 - "canManageProfiles"
Cohesion: 0.13
Nodes (38): DashboardPage(), ManageAccessDialog(), sendBroadcast(), addCalendarMember(), addCalendarMembers(), copyTaskToDates(), getAccessibleCalendarMap(), getCalendarMembers() (+30 more)

### Community 91 - "listing-table.tsx"
Cohesion: 0.15
Nodes (17): Row, Align, BulletRatio(), Count(), ListingTableRow, Ratio(), SortState, Th() (+9 more)

### Community 92 - "page.tsx"
Cohesion: 0.24
Nodes (8): BroadcastCandidate, UpcomingEvent, UpcomingOverview(), UpcomingTask, calendar, tasks, calendarLink(), taskLink()

## Knowledge Gaps
- **384 isolated node(s):** `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem` (+379 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `calendar.ts`, `Auth & Staff Management`, `Sponsored Brands Upload - Campaign Data`, `utils.ts`, `Root Layout`, `sp-api.ts`, `build.ts`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `skeleton.tsx`, `fba-fee-tracker.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `session.ts`, `nav.ts`, `marketplaces.ts`, `page.tsx`, `dashboard-access-grid.tsx`, `alert-change.tsx`, `layout.tsx`, `staff-drilldown.tsx`, `page-header.tsx`, `task-form-dialog.tsx`, `page.tsx`, `fba-fee-calculator.ts`, `page.tsx`, `staff-profile.ts`, `listing-table.tsx`, `page.tsx`?**
  _High betweenness centrality (0.128) - this node is a cross-community bridge._
- **Why does `getSession()` connect `canManageProfiles` to `calendar.ts`, `PPC Top-Up Automation`, `Auth & Staff Management`, `PPC Schedule AI Import`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `page.tsx`, `tabs.tsx`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `fba-fee-tracker.ts`, `fba-fee-calculator.ts`, `server.ts`, `getStaffDirectory`, `page.tsx`, `page.tsx`, `marketplaces.ts`, `layout.tsx`, `listing-score.ts`, `staff-drilldown.tsx`, `nav.tsx`, `task-form-dialog.tsx`, `page-header.tsx`, `session.ts`, `page.tsx`, `page.tsx`, `staff-profile.ts`, `fba-fee-tracker-constants.ts`, `page.tsx`?**
  _High betweenness centrality (0.107) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `PPC Schedule AI Import` to `calendar.ts`, `PPC Top-Up Automation`, `Auth & Staff Management`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `fba-fee-tracker.ts`, `fba-fee-calculator.ts`, `page.tsx`, `marketplaces.ts`, `layout.tsx`, `listing-score.ts`, `nav.tsx`, `task-form-dialog.tsx`, `page.tsx`, `page.tsx`, `staff-profile.ts`, `devDependencies`, `fba-fee-tracker-constants.ts`, `canManageProfiles`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **What connects `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY` to the rest of the system?**
  _387 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `calendar.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06153846153846154 - nodes in this community are weakly interconnected._
- **Should `PPC Top-Up Automation` be split into smaller, more focused modules?**
  _Cohesion score 0.05820476858345021 - nodes in this community are weakly interconnected._
- **Should `Package Dependencies (package.json)` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._