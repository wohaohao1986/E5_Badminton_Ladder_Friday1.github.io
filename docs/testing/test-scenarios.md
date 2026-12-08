# E2E Test Scenarios - E5 Badminton Ladder Friday

## Overview
This document outlines all 6 primary test scenarios for comprehensive end-to-end testing of the E5 Badminton Ladder application. Each scenario includes detailed steps, expected results, edge cases, and validation points.

**Test Environment:**
- Viewports: Desktop (1920x1080), Tablet (768x1024), Mobile (480x800)
- Network: Normal + 3G throttling
- Application: Running on `http://localhost:3000`

---

## Scenario 1: Add Player Flow

**Purpose:** Verify that new players can be successfully added to the ladder  
**Expected Duration:** 2-3 minutes  
**Viewports:** All (Desktop, Tablet, Mobile)

### Steps

**1. Navigate to Ranking Page**
- Action: Open `http://localhost:3000` → Click "排名" (Ranking) tab
- Expected: Ranking page loads with current player list
- Validation: Player table visible with columns (Name, Category, Ranking, Stats)

**2. Locate Add Player Button**
- Action: Scroll to find "+ Add Player" or similar button
- Expected: Add Player button visible and clickable
- Validation: Button has clear label and proper styling

**3. Click Add Player Button**
- Action: Click "Add Player" button
- Expected: Modal dialog opens with player form
- Validation: Modal overlay visible, form fields displayed (Name, Category, etc.)

**4. Fill Player Name**
- Action: Click name input field → Type "Test Player 1"
- Expected: Text entered in name field
- Validation: Text appears correctly in input, no console errors

**5. Select Category**
- Action: Click category dropdown → Select "huitailang" (灰太狼)
- Expected: Dropdown opens, category selected
- Validation: "huitailang" shows as selected value

**6. Submit Form**
- Action: Click "确认" (Confirm) button
- Expected: Modal closes, success message appears
- Validation: Toast/alert message: "Player added successfully" or similar

**7. Verify Player in List**
- Action: Check ranking table for new player
- Expected: "Test Player 1" appears in table with category "huitailang"
- Validation: Player present, correct category, ranking assigned

**8. Verify Data Persistence**
- Action: Refresh page (F5)
- Expected: "Test Player 1" still visible in ranking table
- Validation: Player data persisted to backend

### Edge Cases

**Edge Case 1: Duplicate Player Name**
- Action: Try to add player with existing name
- Expected: Error message: "Player already exists"
- Validation: Player not added, modal remains open

**Edge Case 2: Empty Name Field**
- Action: Leave name blank → Click Confirm
- Expected: Validation error: "Name is required"
- Validation: Form validation works, player not added

**Edge Case 3: Close Modal Without Saving**
- Action: Click modal close (X) button without submitting
- Expected: Modal closes, no player added
- Validation: Ranking table unchanged

**Edge Case 4: Mobile Keyboard**
- Viewport: Mobile (480x800)
- Action: Tap name field → Type name on mobile keyboard
- Expected: Keyboard handles input correctly, form still visible
- Validation: Text entered, no layout shift issues

### Validation Points
- [ ] Player added to database
- [ ] Player appears in ranking table
- [ ] Player ranking calculated correctly
- [ ] Success message displayed
- [ ] Data persists after page refresh
- [ ] Mobile keyboard doesn't break form layout

---

## Scenario 2: Create Groups Flow

**Purpose:** Verify that player groups can be created and arranged correctly  
**Expected Duration:** 3-5 minutes  
**Viewports:** Desktop, Tablet (Mobile may require scrolling)

### Steps

**1. Navigate to Groups Page**
- Action: Click "分组" (Groups) tab
- Expected: Groups page loads
- Validation: Page title "分组" visible, current groups displayed

**2. Verify Players Are Available**
- Action: Check that players added in Scenario 1 are available
- Expected: Player pool shows all active players
- Validation: Player list shows all players including "Test Player 1"

**3. Locate Create Groups Button**
- Action: Find "Create New Groups" or "重新分组" button
- Expected: Button visible and enabled
- Validation: Button styling matches design

**4. Click Create Groups Button**
- Action: Click "Create New Groups" button
- Expected: Groups creation dialog/form appears
- Validation: Form shows options for group configuration

**5. Configure Groups**
- Action: Specify number of players per group (4 or 5)
- Expected: Configuration options displayed
- Validation: Input accepts valid values (4-5)

**6. Submit Groups Creation**
- Action: Click "确认" (Confirm) button
- Expected: Modal closes, page updates with new groups
- Validation: Groups table populated with new groups

**7. Verify Group Distribution**
- Action: Check group composition
- Expected: Players distributed across groups evenly
- Validation: 
  - Each group has 4-5 players
  - All active players assigned to a group
  - Categories distributed fairly (mix of huitailang/xiyangyang)

**8. Verify Group Display**
- Action: Inspect group detail view or expand groups
- Expected: Can see player names within each group
- Validation: Player names correctly displayed in groups

**9. Data Persistence Check**
- Action: Refresh page
- Expected: Groups still visible with same composition
- Validation: Group data persisted to backend

### Edge Cases

**Edge Case 1: Insufficient Players**
- Action: Set group size to 5 when only 4 players active
- Expected: Error message or warning
- Validation: Cannot create groups with invalid configuration

**Edge Case 2: Adjust Group Sizes**
- Action: After groups created, try to manually move player between groups
- Expected: Drag-and-drop or modal interface works
- Validation: Player moves successfully, group balancing maintains

**Edge Case 3: Tablet View**
- Viewport: Tablet (768x1024)
- Action: View groups in tablet layout
- Expected: Groups still readable, no horizontal scrolling needed
- Validation: Responsive design works properly

### Validation Points
- [ ] Groups created with correct player count
- [ ] Players distributed evenly across categories
- [ ] Group display shows all players
- [ ] Groups persisted after refresh
- [ ] Group modification possible (if applicable)
- [ ] Mobile/Tablet layouts work correctly

---

## Scenario 3: Generate Matches Flow

**Purpose:** Verify that round-robin matches are generated correctly for groups  
**Expected Duration:** 2-4 minutes  
**Viewports:** Desktop, Tablet

### Steps

**1. Navigate to Matches Page**
- Action: Click "比赛" (Matches) tab
- Expected: Matches page loads
- Validation: Page shows current round and matches section

**2. Verify Groups Exist**
- Action: Check that groups are present in system
- Expected: System shows "Groups ready for match generation"
- Validation: Groups exist and are accessible

**3. Locate Generate Matches Button**
- Action: Find "Generate Matches" or "生成比赛" button
- Expected: Button visible
- Validation: Button enabled when groups exist

**4. Click Generate Matches**
- Action: Click generate button
- Expected: Matches generation dialog appears or process starts
- Validation: Loading state shown if async operation

**5. Confirm Match Generation**
- Action: Review proposed matches → Click "确认" (Confirm)
- Expected: Matches generated and displayed
- Validation: Match list populated

**6. Verify Match Composition**
- Action: Inspect individual matches
- Expected: Each match has:
  - 2 teams
  - 2-3 players per team
  - Players from same group
  - Reasonable balance
- Validation: All 6 criteria met for each match

**7. Verify Round-Robin Coverage**
- Action: Count total matches per group
- Expected: 
  - 4-player group: 3 matches
  - 5-player group: 5 matches
- Validation: Correct number of matches per group

**8. Check Score Entry Fields**
- Action: Inspect match row
- Expected: Score input fields present for each match
- Validation: Fields empty (no scores yet), ready for entry

**9. Data Persistence**
- Action: Refresh page
- Expected: Same matches visible
- Validation: Matches persisted to backend

### Edge Cases

**Edge Case 1: Regenerate Matches**
- Action: Click generate again on same round
- Expected: Either error "Matches already exist" or confirmation dialog
- Validation: Prevents accidental regeneration

**Edge Case 2: Empty Group**
- Scenario: If somehow a group has no players
- Expected: Error "Cannot generate matches for empty group"
- Validation: Graceful error handling

**Edge Case 3: Tablet View Match Table**
- Viewport: Tablet (768x1024)
- Action: View match table on tablet
- Expected: Table responsive, no horizontal scroll if possible
- Validation: Readable on tablet screen

### Validation Points
- [ ] All matches generated with correct composition
- [ ] Match count correct (3 per 4-player, 5 per 5-player group)
- [ ] Players appear in multiple matches (round-robin)
- [ ] Score entry fields present
- [ ] Matches persisted after refresh
- [ ] Error handling for edge cases works

---

## Scenario 4: Record Match Scores Flow

**Purpose:** Verify that match scores can be recorded and updated correctly  
**Expected Duration:** 3-5 minutes  
**Viewports:** All (Desktop, Tablet, Mobile)

### Steps

**1. Navigate to Matches Page**
- Action: Click "比赛" (Matches) tab
- Expected: Matches page shows pending/unfinished matches
- Validation: Match list displayed with score fields

**2. Identify Incomplete Match**
- Action: Find a match with empty score fields
- Expected: Match shows as "未完成" or similar (not completed)
- Validation: Score fields are blank

**3. Click on Match Score Field**
- Action: Click first team's score input field
- Expected: Input field becomes active/focused
- Validation: Field highlighted, cursor visible

**4. Enter First Team Score**
- Action: Type "21" (first team score)
- Expected: Score entered in first field
- Validation: Number appears in field, no letters accepted

**5. Enter Second Team Score**
- Action: Tab to second score field → Type "15"
- Expected: Both scores now displayed
- Validation: Scores show correctly

**6. Submit Match Result**
- Action: Click "保存" (Save) or press Enter
- Expected: Match marked as completed, scores saved
- Validation: 
  - Success message appears
  - Match row updates to show "已完成" (completed)

**7. Verify Score Calculation**
- Action: Check if winner determined correctly (21 > 15 = Team 1 wins)
- Expected: Winner indicated (highlight or trophy icon)
- Validation: Correct team marked as winner

**8. Check Player Stats Updated**
- Action: Navigate to Ranking page
- Expected: Player statistics updated:
  - Win count increased for winning team
  - Loss count increased for losing team
  - Win rate updated
- Validation: Stats reflect new match result

**9. Data Persistence**
- Action: Refresh page → Return to Matches
- Expected: Score still shows as completed
- Validation: Score data persisted

### Edge Cases

**Edge Case 1: Invalid Score (Both Equal)**
- Action: Enter same score for both teams (e.g., "21" vs "21")
- Expected: Error message or tie handling
- Validation: System handles tie or rejects duplicate

**Edge Case 2: Negative Score**
- Action: Try to enter negative number
- Expected: Rejected or converted to positive
- Validation: Input validation works

**Edge Case 3: Edit Score After Submission**
- Action: Try to change already-recorded score
- Expected: Either "Cannot edit completed match" or allows edit with confirmation
- Validation: Business logic respected

**Edge Case 4: Mobile Score Entry**
- Viewport: Mobile (480x800)
- Action: Enter scores on mobile with numeric keyboard
- Expected: Keyboard displays numbers, input works smoothly
- Validation: No layout issues with keyboard open

**Edge Case 5: Partial Score (Only One Team)**
- Action: Enter first team score but not second, then save
- Expected: Error "Both scores required" or similar
- Validation: Validation prevents incomplete entry

### Validation Points
- [ ] Scores entered and saved correctly
- [ ] Winner determined correctly
- [ ] Player stats updated after score entry
- [ ] Scores persist after page refresh
- [ ] Invalid inputs rejected with clear messages
- [ ] Mobile number keyboard works smoothly

---

## Scenario 5: Finish Round Flow

**Purpose:** Verify that a round can be completed and system transitions to next round  
**Expected Duration:** 2-3 minutes  
**Viewports:** Desktop, Tablet

### Steps

**1. Navigate to Matches Page**
- Action: Click "比赛" (Matches) tab
- Expected: Matches page shown
- Validation: Current round displayed

**2. Verify All Matches Completed**
- Action: Review all matches in current round
- Expected: All matches show "已完成" (completed) with scores
- Validation: No pending/incomplete matches visible

**3. Verify All Players Have Played**
- Action: Check that all players in each group played in this round
- Expected: All active players in matches
- Validation: No players left without matches

**4. Locate Finish Round Button**
- Action: Look for "完成本轮" (Finish Round) or similar button
- Expected: Button visible and enabled
- Validation: Button only enabled when all matches completed

**5. Click Finish Round Button**
- Action: Click "Finish Round" button
- Expected: Confirmation dialog appears
- Validation: Asks "Are you sure?" or similar

**6. Confirm Round Completion**
- Action: Click "确认" (Confirm) in dialog
- Expected: Dialog closes, page updates
- Validation: Loading/processing state shown briefly

**7. Verify Round Transition**
- Action: Check current round indicator
- Expected: Round number incremented (e.g., Round 1 → Round 2)
- Validation: New round displayed

**8. Verify Rankings Updated**
- Action: Navigate to Ranking page
- Expected: Player rankings updated based on round results
- Validation: Rankings reflect current standings

**9. Verify Previous Round Data Saved**
- Action: Check if can still view previous round matches
- Expected: Previous round matches archived/accessible
- Validation: Historical data preserved

**10. Verify Groups Reset for New Round**
- Action: Navigate to Matches page
- Expected: New round shows no matches yet (ready for generation)
- Validation: Clean state for new round

### Edge Cases

**Edge Case 1: Incomplete Match in Round**
- Action: Try to finish round when one match has no score
- Expected: Error "Cannot finish round: incomplete matches remain"
- Validation: Prevents invalid state transition

**Edge Case 2: Finish Round Without Confirmation**
- Action: Click Finish Round → Cancel in dialog
- Expected: Dialog closes, round NOT finished
- Validation: Cancellation works, state unchanged

**Edge Case 3: Finish Round Twice**
- Action: Finish round → Immediately try to finish again
- Expected: "Round already finished" error or button disabled
- Validation: Prevents duplicate completion

**Edge Case 4: Ranking Tie-Breaking**
- Action: If two players have equal stats after round
- Expected: Tie-breaker logic applied (net score or other)
- Validation: Clear ranking order established

### Validation Points
- [ ] All matches must be completed before finishing round
- [ ] Round number incremented correctly
- [ ] Rankings updated based on results
- [ ] Previous round data archived
- [ ] New round initialized properly
- [ ] Prevents duplicate/invalid round completion

---

## Scenario 6: Edge Cases and Error Scenarios

**Purpose:** Verify that system handles errors, edge cases, and unusual user interactions gracefully  
**Expected Duration:** 4-6 minutes (broken into sub-tests)  
**Viewports:** All (testing specific to viewport where relevant)

### Error Scenario 1: Network Failure During Save

**Steps:**
1. Open match score entry
2. Throttle network to 3G or simulate offline
3. Try to save score
4. Expected: 
   - Loading indicator shown
   - After timeout: Error message "Network error. Retry?" or similar
   - Scores retained in form for retry
5. Validation: Error handled gracefully, user can retry

---

### Error Scenario 2: Invalid Data State

**Steps:**
1. Access browser DevTools Console
2. Manually corrupt player data (e.g., delete required field)
3. Reload page
4. Expected:
   - App detects invalid state
   - Shows error or notification
   - Attempts recovery or offers data reset
5. Validation: App doesn't crash, error message helpful

---

### Error Scenario 3: Concurrent Modifications

**Steps:**
1. Open two browser tabs/windows with same app
2. In tab 1: Add player
3. In tab 2: Check player list (may not see new player)
4. Refresh tab 2
5. Expected: Tab 2 now shows new player
6. Validation: No conflict or corruption when modified in different tabs

---

### Error Scenario 4: Mobile Responsiveness Issues

**Steps:**
1. Set viewport to Mobile (480x800)
2. Test all primary flows (Add, Group, Match, Score, Finish)
3. Expected:
   - Forms fit on screen without horizontal scroll
   - Buttons clickable (minimum 44x44 px)
   - Modals don't exceed viewport
4. Validation: 
   - [ ] No horizontal scroll necessary
   - [ ] All elements touch-friendly
   - [ ] Text readable on small screen

---

### Error Scenario 5: Empty State Handling

**Steps:**
1. Reset app to empty state (or test on new instance)
2. Navigate to each page (Ranking, Groups, Matches)
3. Expected:
   - Each page shows appropriate "no data" message
   - CTA button to create first item (e.g., "Add Player" if empty)
   - No broken UI or console errors
4. Validation: Empty states clear and helpful

---

### Error Scenario 6: Session Timeout / Re-login

**Steps:**
1. Perform action (e.g., add player)
2. Manually clear session/auth token from localStorage
3. Try to perform next action
4. Expected:
   - System detects invalid session
   - Redirects to login or shows auth error
   - After re-auth, can continue
5. Validation: Auth flow works, state preserved where appropriate

---

### Error Scenario 7: Large Data Set Performance

**Steps:**
1. Add 20+ players to system
2. Create groups with all players
3. Generate matches
4. Expected:
   - Pages load within 3 seconds
   - No lag when scrolling
   - No console warnings about performance
5. Validation:
   - [ ] Load time < 3s
   - [ ] Scroll smooth
   - [ ] No memory leaks visible

---

### Edge Case 8: Keyboard Navigation

**Steps:**
1. Set viewport to any
2. Use Tab key to navigate all form elements
3. Use Enter to submit forms
4. Use Esc to close modals
5. Expected:
   - Tab order logical (left to right, top to bottom)
   - Form submission works with Enter
   - Modals close with Esc
6. Validation: Keyboard-only navigation possible

---

### Edge Case 9: Browser Back Button

**Steps:**
1. Navigate: Ranking → Groups → Matches
2. Click browser Back button multiple times
3. Expected:
   - Browser history respected
   - Pages load from correct state
   - Data not duplicated
4. Validation: Browser history works as expected

---

### Edge Case 10: Category Filtering

**Steps:**
1. Add players with both categories (huitailang, xiyangyang)
2. Click category filter
3. Select "huitailang" only
4. Expected:
   - Ranking table shows only huitailang players
   - Count updated
   - Rankings still correct
5. Validation: Filtering works correctly

---

## Summary Table

| Scenario | Duration | Viewports | Focus | Critical? |
|----------|----------|-----------|-------|-----------|
| 1: Add Player | 2-3 min | All | Data entry, validation | ✅ Yes |
| 2: Create Groups | 3-5 min | Desktop, Tablet | Grouping logic | ✅ Yes |
| 3: Generate Matches | 2-4 min | Desktop, Tablet | Match generation | ✅ Yes |
| 4: Record Scores | 3-5 min | All | Score entry, stats update | ✅ Yes |
| 5: Finish Round | 2-3 min | Desktop, Tablet | Round transition, ranking | ✅ Yes |
| 6: Error Scenarios | 4-6 min | All | Error handling, edge cases | ⚠️ Important |

**Total Expected Test Duration:** 16-26 minutes for full suite  
**Total Edge Cases Covered:** 20+

---

## Test Environment Setup

**Before Running Tests:**
```bash
# 1. Start server
npm start

# 2. Verify server running
curl http://localhost:3000

# 3. Have browser open to http://localhost:3000
# 4. Have test-results folder ready for screenshots

# 5. For network throttling tests:
#    - Open DevTools (F12)
#    - Go to Network tab
#    - Find throttling dropdown (top of Network tab)
#    - Select "Slow 3G"
```

**Test Data Requirements:**
- Fresh database (or known state)
- At least 2 players pre-loaded for testing
- Server logs accessible for debugging

---

## Validation Checklist

After all scenarios complete:
- [ ] All 6 scenarios executed successfully
- [ ] All edge cases tested and handled
- [ ] No console errors observed
- [ ] All 3 viewports tested (Desktop, Tablet, Mobile)
- [ ] Network throttling scenarios passed
- [ ] Mobile keyboard interactions smooth
- [ ] Data persisted correctly
- [ ] Previous round data archived
- [ ] Error messages clear and helpful
- [ ] Performance acceptable (< 3s load time)

---

**Document Version:** 1.0  
**Created:** Phase 3 - Task 1  
**Last Updated:** 2026-12-07
