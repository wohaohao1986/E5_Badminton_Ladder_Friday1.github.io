# E5 Badminton Ladder Glossary

This glossary maps the Chinese and English terminology used in the ladder and Opens applications.

## 灰太狼 (huitailang)
**English:** Advanced players

**Definition:** The stronger ladder category used for Friday session player grouping and ranking.

**Example:** "Alice belongs to the 灰太狼 category."

**Related:** 喜羊羊 (xiyangyang)

**Where used:** Friday session player records, category selectors, ranking tables, and match generation

## 喜羊羊 (xiyangyang)
**English:** Intermediate players

**Definition:** The intermediate ladder category used for Friday session.

**Example:** "Bob is registered in 喜羊羊."

**Related:** 灰太狼 (huitailang)

**Where used:** Friday session player records, category selectors, ranking tables, and match generation

## 百分百 (100%)
**English:** Monday category "100%"

**Definition:** Monday regular players category configured with key `100%`.

**Example:** "Monday players can be in 百分百 (100%)."

**Related:** 250, 会话 (Session)

**Where used:** Monday session category mapping in `window.CATEGORY_NAMES`

## 250
**English:** Monday category "250"

**Definition:** Monday senior players category configured with key `250`.

**Example:** "Monday players can be in 250."

**Related:** 百分百 (100%), 会话 (Session)

**Where used:** Monday session category mapping in `window.CATEGORY_NAMES`

## 分组 (Grouping)
**English:** Grouping

**Definition:** Dividing active players into round-robin groups for the current round.

**Example:** "Generate 分组 before creating matches."

**Related:** 组别, 自动分组

**Where used:** Admin page and group-management APIs

## 比赛 (Match/Game)
**English:** Match

**Definition:** One doubles pairing and score record between two teams.

**Example:** "The current 比赛 is pending until a score is submitted."

**Related:** 报分, 已完成比赛

**Where used:** Match, score, and history pages

## 排名 (Ranking)
**English:** Ranking

**Definition:** A player's ordered position within a category.

**Example:** "The player was ranked #3 after enabling."

**Related:** 平均排名, 升级, 降级

**Where used:** Admin panel, 总排名, round history

## 平均排名 (Average ranking)
**English:** Average rank

**Definition:** The player's average position over a configured number of recent rounds.

**Example:** "A returning player is placed according to 平均排名."

**Related:** 回归选手, 排名规则

**Where used:** Re-enabling players and ranking calculations

## 升级 (Promotion)
**English:** Promotion

**Definition:** Moving a player upward after a round because of their group result.

**Example:** "The first-place player in a group is 升级."

**Related:** 降级, 升降级

**Where used:** End-of-round ranking updates and history

## 降级 (Relegation)
**English:** Relegation

**Definition:** Moving a player downward after a round because of their group result.

**Example:** "The last-place player in a group may be 降级."

**Related:** 升级, 升降级

**Where used:** End-of-round ranking updates and history

## 升降级 (Promotion and relegation)
**English:** Promotion/relegation

**Definition:** The combined ranking movement applied after round completion.

**Example:** "Select 本轮结束（升降级） to finish the round."

**Related:** 升级, 降级

**Where used:** Admin finish-round workflow

## 本轮 (Current round)
**English:** Current round

**Definition:** The active competition round in a ladder season.

**Example:** "Only scores from 本轮 can be edited before the round ends."

**Related:** 轮次, 历史记录

**Where used:** Match, score, admin, and history pages

## 轮次 (Round)
**English:** Round

**Definition:** A numbered stage containing grouped matches.

**Example:** "Round 3 has one complete and two pending matches."

**Where used:** Match records and round history

## 赛季 (Season)
**English:** Season

**Definition:** A tournament period with accumulated history, rankings, and statistics.

**Example:** "启动新赛季 resets match and round state."

**Related:** 当前赛季, 历史记录

**Where used:** Season management and ranking selector

## 当前赛季 (Current season)
**English:** Current season

**Definition:** The active season displayed throughout the ladder application.

**Example:** "The current 当前赛季 is 2026/27."

**Related:** 赛季, 历史赛季

**Where used:** Data store, season card, ranking and history pages

## 历史记录 (History)
**English:** Match history

**Definition:** Archived rounds and match results for a season.

**Example:** "Open 历史记录 to inspect a previous round."

**Related:** 赛季, 轮次

**Where used:** History page

## 报分 (Score reporting)
**English:** Score submission

**Definition:** Entering and saving match results for a pending match.

**Example:** "Use the 报分 page to submit 21:18."

**Related:** 比赛, 已完成比赛

**Where used:** Score page and match APIs

## 已完成比赛 (Completed match)
**English:** Completed match

**Definition:** A match for which both team scores have been recorded.

**Example:** "已完成比赛 appears in green."

**Related:** 比赛, 待比赛

**Where used:** Score and match pages

## 待比赛 (Pending match)
**English:** Pending match

**Definition:** A match that has not yet been completed.

**Example:** "A 待比赛 match must be scored or recorded as 0:0."

**Related:** 已完成比赛, 报分

**Where used:** Score and match pages

## 净胜分 (Net score)
**English:** Net score

**Definition:** Score difference between a player's or team's score and the opponent's score.

**Example:** "A 21:15 win contributes +6 to 净胜分."

**Related:** 胜数, 比赛数

**Where used:** Group ranking and player statistics

## 胜数 (Wins)
**English:** Win count

**Definition:** Number of completed matches won by a player.

**Related:** 比赛数, 胜率

**Where used:** Player statistics and ranking tables

## 比赛数 (Matches played)
**English:** Match count

**Definition:** Number of completed or recorded matches played by a player.

**Related:** 胜数, 净胜分

**Where used:** Ranking and statistics displays

## 胜率 (Win rate)
**English:** Win percentage

**Definition:** Wins divided by matches played.

**Example:** "Three wins from five matches gives a 60% 胜率."

**Related:** 胜数, 比赛数

**Where used:** Calculated player statistics

## 参赛 (Participating)
**English:** Active participant

**Definition:** A player included in this round's available player pool.

**Related:** 停用, 启用

**Where used:** Active-player counts and grouping

## 停用 (Deactivate)
**English:** Deactivate

**Definition:** Marking a player inactive for the current or future rounds.

**Example:** "The user selected 停用 for Bob."

**Related:** 启用, 不参赛

**Where used:** Admin player management

## 启用 (Activate)
**English:** Activate

**Definition:** Restoring an inactive player to the participating player pool.

**Example:** "The system may place an 启用 player near previous-round neighbors."

**Related:** 停用, 回归选手

**Where used:** Admin player management

## 回归选手 (Returning player)
**English:** Returning player

**Definition:** An inactive player who has been re-enabled and needs rank assignment.

**Related:** 启用, 平均排名, 上轮位置

**Where used:** Ranking re-calculation

## 上轮位置 (Last-round position)
**English:** Previous-round position

**Definition:** A player's rank or neighbors recorded in the previous completed round.

**Example:** "A same-round restore should recover the player's 上轮位置."

**Related:** 回归选手, 历史排名

**Where used:** Enable/disable ranking explanation

## 新选手 (New player)
**English:** New player

**Definition:** A player with no prior ladder history.

**Example:** "A 新选手 is normally placed at the end of the category."

**Related:** 排名, 默认排名

**Where used:** Player creation and ranking

## Drop-in
**English:** Drop-in player

**Definition:** A visiting or occasional player who is not a regular Friday or Monday member.

**Example:** "Mark the player as Drop-in when registering a guest."

**Where used:** Player registration and admin player cards

## 缺席比赛 (Match absence)
**English:** Tournament absence

**Definition:** An inactive or unavailable status indicating the player is absent for the current round.

**Related:** 家属替换

**Where used:** Admin player status checkbox

## 家属替换 (Family substitute)
**English:** Family substitute

**Definition:** A special substitute entry or status used for player replacement.

**Where used:** Admin absence controls

## 改类别 (Change category)
**English:** Change player category

**Definition:** Moving a player between session-specific category pairs (Friday: 灰太狼/喜羊羊; Monday: 100%/250).

**Where used:** Admin player action menu

## 改排名 (Change rank)
**English:** Edit player rank

**Definition:** Manually assigning a new ranking position within a category.

**Example:** "The admin changes a player's rank before generating groups."

**Where used:** Admin player action menu

## 管理面板 (Admin panel)
**English:** Administration panel

**Definition:** UI for player, group, match, season, and ranking management.

**Where used:** Friday and Monday admin pages

## 自动分组 (Automatic grouping)
**English:** Generate groups automatically

**Definition:** Creates groups from active players according to ladder grouping rules.

**Where used:** Generate groups and matches action

## 随机报分 (Auto-fill scores)
**English:** Random score fill

**Definition:** Test-only operation that assigns random scores to matches.

**Where used:** Admin test controls

## 公开赛 (Opens)
**English:** Opens tournament

**Definition:** A separate mixed-gender tournament system with imports, pairing plans, and match records.

**Where used:** Opens page and `e5_opens.json`

## 男子 (Males)
**English:** Male players

**Definition:** Male-player pool within an Opens tournament category.

**Where used:** Opens rosters and match grouping

## 女子 (Females)
**English:** Female players

**Definition:** Female-player pool within an Opens tournament category.

**Where used:** Opens rosters and match grouping

## 混合 (Cross/Mixed)
**English:** Mixed-gender match

**Definition:** A match pairing one male and one female combination against another.

**Related:** 男女混合, cross match

**Where used:** Opens match generation

## 分组计划 (Pair plan)
**English:** Pairing plan

**Definition:** Rules describing team codes and matches for an Opens player count.

**Example:** `"6M_6F"` identifies a plan for six males and six females.

**Where used:** `opens_pair_plan.json` and pairing utilities

## 跨组 (Cross-group)
**English:** Cross group

**Definition:** A temporary grouping section used to assign female players across mixed matches.

**Where used:** Opens group allocation

## 跨组分配说明 (Cross-allocation explanation)
**English:** Cross-allocation explanation

**Definition:** UI text describing how female players are allocated among Opens cross groups.

**Where used:** Opens detail page

## 报名截止 (Registration deadline)
**English:** Registration deadline

**Definition:** The time after which players may no longer change the active-player registration list.

**Where used:** Ladder homepage instructions

## 豁免书 (Waiver)
**English:** Liability waiver

**Definition:** A form that drop-in players submit before participating.

**Where used:** Ladder homepage notice

## 管理员验证 (Admin authentication)
**English:** Admin verification

**Definition:** Username and password check required for sensitive operations.

**Where used:** Delete, reset, ranking edit, grouping, and season APIs

## 排名管理 (Rank management)
**English:** Ranking management

**Definition:** The admin section for viewing and updating player ranks and active status.

**Where used:** Admin ranking list

## 统计信息 (Statistics)
**English:** Statistics

**Definition:** Counts for rounds, players, active participants, groups, matches, and completed matches.

**Where used:** Admin page

## 数据同步 (Data synchronization)
**English:** Data sync

**Definition:** Re-fetching the authoritative store from the server after mutations.

**Where used:** Browser API helpers and render functions

## API
**English:** Application Programming Interface

**Definition:** HTTP endpoints used for reading and updating ladder or Opens data.

**Where used:** Express server and browser fetch helpers

## 路由 (Route)
**English:** Express route

**Definition:** A server handler mapped to an HTTP method and URL path.

**Example:** `PUT /api/player/` updates a player.

**Where used:** `src/routes/playerRoutes.js`, `matchRoutes.js`, and `opensRoutes.js`

## 工具函数 (Utility)
**English:** Utility function

**Definition:** Reusable algorithm or file-operation logic in `src/utils`.

**Related:** dataUtils, pairingUtils, fileUtils

**Where used:** Server route handlers

## JSON 数据库 (JSON store)
**English:** JSON data store

**Definition:** The project's file-based persistence format.

**Example:** `badminton_ladder_friday.json` stores ladder data.

**Where used:** `src/data` and `fileUtils.js`

## 安全写入 (Safe write)
**English:** Safe JSON write

**Definition:** Persisting JSON data through project file helpers.

**Related:** 安全读取

**Where used:** Server mutations

## 安全读取 (Safe read)
**English:** Safe JSON read

**Definition:** Loading JSON data with a default fallback for missing or invalid content.

**Related:** 安全写入

**Where used:** Server startup and route handlers

## 会话 (Session)
**English:** Ladder session

**Definition:** A URL/API prefix separating Friday and Monday stores.

**Example:** Monday uses `window.LADDER_SESSION = "/monday"`.

**Category mapping:** Friday uses 灰太狼/喜羊羊; Monday uses 100%/250.

**Where used:** `api.js` and server session middleware

## 页面导航 (Page navigation)
**English:** Tab navigation

**Definition:** Showing one content page while hiding the others.

**Where used:** `showPage()` in `app.js`

## 渲染 (Render)
**English:** Render

**Definition:** Generating DOM HTML from the current data store.

**Example:** `renderAdmin()` rebuilds the player-management list.

**Where used:** Feature modules in `app-*.js`
