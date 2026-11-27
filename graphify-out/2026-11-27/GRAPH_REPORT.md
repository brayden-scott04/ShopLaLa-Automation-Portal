# Graph Report - LaLaGreen-Automation-Portal  (2026-11-27)

## Corpus Check
- 252 files · ~206,331 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2006 nodes · 6669 edges · 88 communities (66 shown, 22 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.53)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c6ad5218`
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
- price-change-plans.ts
- devDependencies
- vercel.json
- canManageProfiles
- package.json
- build.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 217 edges
2. `createServiceClient()` - 157 edges
3. `getSession()` - 131 edges
4. `createClient()` - 94 edges
5. `useT()` - 88 edges
6. `requireItemEdit()` - 55 edges
7. `assertItemAccess()` - 48 edges
8. `Button()` - 44 edges
9. `useCanEdit()` - 43 edges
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

## Communities (88 total, 22 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.11
Nodes (29): buildRows(), DimsDiff(), dimsText(), FbaFeeTrackerView(), Filter, money(), num(), pct() (+21 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.06
Nodes (89): GET(), AcosScheduleCard(), isManualTopUpFuture(), LiveProjectionCard(), nextUpcomingSlot(), PpcTopUpPage(), relativeDayLabel(), statusBadgeClass() (+81 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.15
Nodes (21): DayTasksDialog(), DayView(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS, Section(), TaskCard() (+13 more)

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
Cohesion: 0.07
Nodes (61): AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip() (+53 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.06
Nodes (27): PageHeader(), PlaceholderPage(), advertisements, BASE_PATHS, bulkCampaignUpload, calendar, defineNavItem(), fbaFeeTracker (+19 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.13
Nodes (29): marketplace, asNumber(), callSpApi(), callSpApiJson(), chunk(), credentialsFor(), extractFeaturedPricing(), extractOfferPrice() (+21 more)

### Community 10 - "utils.ts"
Cohesion: 0.08
Nodes (46): WorkflowDiagram(), DeleteFileDialog(), StepEditDialog(), TeamEditDialog(), toForm(), UploadDialog(), EditStepButton(), FileList() (+38 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.13
Nodes (59): sendBroadcast(), AccessResult, addCalendarMember(), addCalendarMembers(), assertAssigneesAllowed(), copyTaskToDates(), createCalendar(), createTask() (+51 more)

### Community 13 - "Root Layout"
Cohesion: 0.13
Nodes (27): ActionResult, BrandLibraryItem, BrandLibrarySection(), AssetsSection(), BrandsSection(), COUNTRIES, DeleteConfirm(), KeywordGarageSection() (+19 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.05
Nodes (40): Adding a Layer-1 group, Adding a new staff member, Adding a page to an existing group, Adding an API route, Ads Bulk Generator tables, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Architecture, Auth System (+32 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.09
Nodes (53): AccountSelect(), DepartmentDialog(), KIND_LABELS, knownLocations(), LabelsDialog(), NodeDialog(), PeopleDialog(), PersonRow() (+45 more)

### Community 25 - "projects.ts"
Cohesion: 0.08
Nodes (45): POST(), BrandRow, IncomingCampaign, ResolveErr, resolveMarketplace(), ResolveOk, budgetFor(), POST() (+37 more)

### Community 26 - "page.tsx"
Cohesion: 0.19
Nodes (16): daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice(), HistoryTable(), NewBulkPricePlanSheet(), NewPricePlanSheet(), nextStepPrice() (+8 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 41 - "build.ts"
Cohesion: 0.18
Nodes (21): changeLine(), dayLabel(), NotificationText, timeText(), timeValue(), useDayLabel(), useNotificationText(), useRelativeTime() (+13 more)

### Community 42 - "projects.ts"
Cohesion: 0.12
Nodes (37): SCOPE_OPTIONS, WEEKDAY_FULL, WEEKDAY_SHORT, ChatPanel(), markdownComponents, PingButton(), PingCandidate, PingResult (+29 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.11
Nodes (34): foldKey(), foldListeners, initials(), isActive(), memoryPins, NavGroupSection(), NavLeaf(), parseFolds() (+26 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.06
Nodes (55): money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPES, sgtDate(), addInto() (+47 more)

### Community 45 - "mail.ts"
Cohesion: 0.10
Nodes (29): RFC-5322, buildRawMessage(), cachedFetchMessages(), CRLF, dedupeAddresses(), encodeHeaderText(), extractText(), fetchMessages() (+21 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.16
Nodes (19): analyzeBulkPriceImport(), ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedPriceImportSheet, detectTargetColumnHeuristically(), extractRowsFromSheet() (+11 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.16
Nodes (17): Banded, expectedFbaFee(), FeeInput, fromRows(), incremental(), IncrementalRate, priceBandOf(), RateTables (+9 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.06
Nodes (78): AdsBulkGeneratorPage(), Step, PartnersView(), withField(), createBrand(), createKeywordTheme(), createVideoAsset(), deleteBrand() (+70 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.15
Nodes (13): devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, tsx, @types/bcryptjs, @types/mailparser (+5 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.22
Nodes (15): ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), detectStatusColumnHeuristically(), extractSkusFromSheet(), findColumn(), INACTIVE_KEYWORDS (+7 more)

### Community 51 - "server.ts"
Cohesion: 0.13
Nodes (24): IncomingCampaign, POST(), BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow() (+16 more)

### Community 52 - "permissions.ts"
Cohesion: 0.06
Nodes (50): GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout(), SponsoredBrandsUploadLayout() (+42 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.13
Nodes (43): DeleteScopeDialog(), NameCalendarDialog(), formatDate(), SearchResults(), toResult(), TaskFormDialog(), UpcomingPanel(), WeekView() (+35 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.11
Nodes (31): cachedRecentEnvelopes(), connectionErrorMessage(), dropPooled(), findSentMailbox(), findTrashMailbox(), folderPath(), getMailMessageImpl(), getMailThreadImpl() (+23 more)

### Community 56 - "session.ts"
Cohesion: 0.11
Nodes (28): workflowAccess(), GET(), POST(), LoginPage(), DashboardPage(), OrgChartPage(), CORE_VALUES, CoreValue (+20 more)

### Community 57 - "page.tsx"
Cohesion: 0.31
Nodes (8): ManageAccessDialog(), sendAiChatMessage(), getStaffDirectory(), ChatMessage, generateAssistantReply(), chatToolDefinitions, runChatTool(), SUBGROUP_LABELS

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.21
Nodes (11): Result, CalendarTask, TaskInput, TaskUpdate, RepeatRule, TaskColorKey, TaskException, EXCLUDED (+3 more)

### Community 59 - "page-header.tsx"
Cohesion: 0.09
Nodes (29): CalendarSidebar(), BroadcastButton(), AddPriceDialog(), AddSkillDialog(), LevelBadge(), LevelPicker(), SummaryTile(), AlertDialogMedia() (+21 more)

### Community 60 - "nav.ts"
Cohesion: 0.08
Nodes (39): distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), Block, BlockMode, newBlock() (+31 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.15
Nodes (27): BANDS, compareRows(), Filter, imagesMissing(), ListingScoreView(), OPPORTUNITIES, SORT_VALUE, ViewMode (+19 more)

### Community 62 - "page.tsx"
Cohesion: 0.12
Nodes (33): addProductPrice(), cleanDetails(), cleanPrice(), deleteProductPrice(), getPriceForSku(), importProductPrices(), listFactories(), listProductPrices() (+25 more)

### Community 63 - "build.ts"
Cohesion: 0.15
Nodes (17): Row, Align, BulletRatio(), Count(), ListingTableRow, Ratio(), SortState, Th() (+9 more)

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.20
Nodes (13): AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts, parseLayout(), readLayout() (+5 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.20
Nodes (16): createSkill(), requireSkillsEditor(), Result, setStaffSkillLevel(), StaffSkillsView, tr(), Role, SessionPayload (+8 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.08
Nodes (38): FeeBreakdownBody(), SCOPE_CURRENCY, StatTile(), STEPS, WizardStep, AlertRankCell(), AsinDetail(), buildRows() (+30 more)

### Community 67 - "layout.tsx"
Cohesion: 0.39
Nodes (12): addRegionsTo(), addSkus(), addSkusGrouped(), deleteSku(), fetchAmazonMissingSkus(), readAllSkusOrdered(), reorderSkus(), replaceSkus() (+4 more)

### Community 68 - "listing-score.ts"
Cohesion: 0.20
Nodes (16): bulkImportListingNotes(), BulkNotesResult, getListingDetail(), getListingScoreOverview(), ListingNotesInput, NOTE_COLUMN_LABELS, NoteColumn, noteColumnFor() (+8 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.11
Nodes (34): AccessRow(), accessSummary(), EMPTY_ACCESS, ManageUsersPage(), StaffMember, changeOwnPassword(), createStaffMember(), deleteStaffMember() (+26 more)

### Community 70 - "nav.tsx"
Cohesion: 0.22
Nodes (8): name, private, scripts, build, dev, lint, start, version

### Community 71 - "pricing-update.ts"
Cohesion: 0.83
Nodes (3): fetchSkuDetail(), fetchSkuPricing(), requireStaff()

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.11
Nodes (31): Row, BulkDimsResult, bulkUpdateTrueDims(), daysBefore(), DimsInput, DimsJson, FbaFeeOverview, FeeAlert (+23 more)

### Community 73 - "task-form-dialog.tsx"
Cohesion: 0.11
Nodes (20): PortalLayout(), LanguageCard(), PasswordField(), SettingsPage(), DirectoryEntry, JobRoleEditor(), TeamPage(), DashboardLink() (+12 more)

### Community 74 - "page-header.tsx"
Cohesion: 0.20
Nodes (13): CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, threadKey(), viewKey(), listMailAccounts() (+5 more)

### Community 75 - "session.ts"
Cohesion: 0.25
Nodes (12): POST(), POST(), toLocale(), setLocaleCookie(), toRole(), clearSessionCookie(), getSecretKey(), setSessionCookie() (+4 more)

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.67
Nodes (3): AccessibleCalendar, CalendarSummary, CalendarRole

### Community 77 - "page.tsx"
Cohesion: 0.12
Nodes (21): MarketplaceOptions(), formatPrice(), MasterListPage(), matchesRegion(), PullFromAmazonSheet(), PullResult, RegionFilter, RegionPicker() (+13 more)

### Community 78 - "listing-sheet.tsx"
Cohesion: 0.09
Nodes (30): AlertChange(), AlertHeading(), asImages(), asStrings(), BulletDiff(), imageId(), ImageRow(), norm() (+22 more)

### Community 80 - "fba-fee-calculator.ts"
Cohesion: 0.27
Nodes (10): Avatar(), AVATAR_COLORS, avatarColor(), formatThreadDate(), MessageBody(), recipientsLine(), splitQuoted(), ThreadView() (+2 more)

### Community 81 - "page.tsx"
Cohesion: 0.21
Nodes (14): GET(), countUnread(), getUnreadNotificationCount(), listNotifications(), markAllNotificationsRead(), markNotificationRead(), Row, toNotification() (+6 more)

### Community 82 - "staff-profile.ts"
Cohesion: 0.21
Nodes (20): StaffDrilldown(), Tab, compareProfileTasks(), StaffProfileView(), addFunctionalManager(), addTeamMember(), createTeam(), friendlyError() (+12 more)

### Community 83 - "price-change-plans.ts"
Cohesion: 0.29
Nodes (5): MARKETPLACE_CODES, MARKETPLACE_IDS, Region, REGION_HOSTS, REGION_LABELS

### Community 84 - "devDependencies"
Cohesion: 0.12
Nodes (21): inter, metadata, RootLayout(), I18nContext, I18nProvider(), useI18n(), Locale, LOCALE_LABELS (+13 more)

### Community 87 - "canManageProfiles"
Cohesion: 0.35
Nodes (10): ALLOWED_STYLE_PROPS, ALLOWED_TAGS, decodeEntities(), emailHtmlToText(), escapeHtml(), sanitizeAttrs(), sanitizeEmailHtml(), sanitizeStyle() (+2 more)

### Community 88 - "package.json"
Cohesion: 0.47
Nodes (4): InsertionPlan, naturalCompare(), planInsertions(), skuPrefix()

### Community 94 - "build.ts"
Cohesion: 0.23
Nodes (14): blockIssues(), BlockSummary, buildCampaigns(), buildName(), Campaign, campaignCountForBlock(), distributeKeywords(), shuffle() (+6 more)

## Knowledge Gaps
- **377 isolated node(s):** `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem` (+372 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `calendar.ts`, `Auth & Staff Management`, `Sponsored Brands Upload - Campaign Data`, `PPC Schedule AI Import`, `utils.ts`, `Root Layout`, `sp-api.ts`, `build.ts`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `fba-fee-tracker.ts`, `fba-fee-calculator.ts`, `session.ts`, `nav.ts`, `marketplaces.ts`, `build.ts`, `dashboard-access-grid.tsx`, `alert-change.tsx`, `staff-drilldown.tsx`, `task-form-dialog.tsx`, `page-header.tsx`, `listing-sheet.tsx`, `fba-fee-calculator.ts`, `staff-profile.ts`?**
  _High betweenness centrality (0.139) - this node is a cross-community bridge._
- **Why does `getSession()` connect `Sponsored Brands Bulk XLSX Builder` to `PPC Top-Up Automation`, `PPC Schedule AI Import`, `utils.ts`, `sp-api.ts`, `projects.ts`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `fba-fee-tracker.ts`, `fba-fee-calculator.ts`, `server.ts`, `permissions.ts`, `getStaffDirectory`, `session.ts`, `page.tsx`, `page.tsx`, `marketplaces.ts`, `listing-score.ts`, `staff-drilldown.tsx`, `pricing-update.ts`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page-header.tsx`, `session.ts`, `page.tsx`, `staff-profile.ts`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `fba-fee-tracker.ts` to `PPC Top-Up Automation`, `marketplaces.ts`, `layout.tsx`, `listing-score.ts`, `PPC Schedule AI Import`, `fba-fee-tracker-view.tsx`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `page-header.tsx`, `page.tsx`, `fba-fee-calculator.ts`, `staff-profile.ts`, `permissions.ts`, `session.ts`, `sp-api.ts`, `page.tsx`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **What connects `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY` to the rest of the system?**
  _380 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `calendar.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10695187165775401 - nodes in this community are weakly interconnected._
- **Should `PPC Top-Up Automation` be split into smaller, more focused modules?**
  _Cohesion score 0.05974607916355489 - nodes in this community are weakly interconnected._
- **Should `Package Dependencies (package.json)` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._