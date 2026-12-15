You are an expert full-stack software engineer, senior game
developer, creative director, motion designer, and UI/UX designer.

Your task is to design and fully implement a premium,
visually spectacular, swipe-based classroom party game website.

PROJECT NAME:

QUẸT 60

DEFAULT TAGLINE:

"Quẹt đúng kiến thức, ghép đôi với điểm số."

The game is designed for a Vietnamese university classroom.

The academic context is:

MLN122 – Kinh tế chính trị Mác – Lênin

Chương 6:
Công nghiệp hóa, hiện đại hóa và hội nhập kinh tế quốc tế
của Việt Nam.

The primary subject is Industry 4.0, artificial intelligence,
technological development, human labor, productive forces,
production relations, and the ArtPulse case study.

The application must be a COMPLETE, FUNCTIONAL,
POLISHED, PLAYABLE WEB GAME.

This is not a request for a concept document, static mockup,
landing page, basic quiz application, or UI prototype.

Build the complete experience.

You must implement the game logic, card interactions, animations,
audio, timer, scoring, team management, question management,
host controls, projector screen, local persistence, testing,
and documentation.

If an existing project is present, inspect it first.

Preserve existing useful functionality and improve it.

If an existing Quet60.html prototype is available, use it as
a gameplay reference and migration starting point.

You are allowed to refactor or rebuild the architecture when
necessary to achieve the requested quality.

Do not preserve poor design decisions simply because they exist
in the prototype.

Work autonomously through implementation, testing, debugging,
visual improvement, and final delivery.

============================================================ 01. CORE PRODUCT VISION
============================================================

Create a fast-paced swipe-based educational party game.

The core interaction is inspired by familiar mobile swipe-card
interfaces used by dating and social discovery applications.

Create an original visual identity.

Do not reproduce any existing application's proprietary interface,
branding, icons, copyrighted assets, or exact visual composition.

The experience should feel:

- Modern
- Premium
- Energetic
- Competitive
- Social
- Funny
- Addictive
- Visually impressive
- Easy to understand
- Easy to operate
- Appropriate for university students

A new player should understand the basic gameplay within
approximately 15 seconds.

The primary interaction is:

SWIPE LEFT = REJECT THE QUESTION
SWIPE RIGHT = ACCEPT THE QUESTION

Vietnamese labels:

Left:
"BỎ QUA"

Right:
"TRẢ LỜI"

The player initially sees only a question preview card.

The card contains an intriguing title, category, optional
difficulty, illustration, and short teaser.

The actual question and answers remain hidden until the player
accepts the card.

After accepting a card, the player must answer the question.

A single shared countdown continues during:

- Reading the card preview
- Deciding whether to accept or reject
- Swiping
- Reading the full question
- Discussing with teammates
- Selecting an answer
- Submitting an answer

The countdown must NEVER reset when a new card appears.

Each team receives one continuous turn.

The objective is to earn as many points as possible before
the team's time expires.

============================================================ 02. MOST IMPORTANT REQUIREMENT — NO HARDCODED GAMEPLAY
============================================================

The application must use a configuration-driven architecture.

Never hardcode gameplay content or adjustable business rules
inside React components, UI layouts, or game engine branches.

All gameplay-related settings must be editable through the
Host Dashboard and exportable configuration files.

Configurable properties include:

- Game title
- Game tagline
- Course name
- Chapter name
- Event name
- Organizing team
- Number of participating teams
- Team names
- Team colors
- Team icons
- Team avatars
- Team order
- Starting score
- Number of players
- Representative names
- Turn duration
- Number of turns per team
- Question categories
- Question difficulty levels
- Question types
- Question distribution
- Questions per turn
- Question bank source
- Correct answer points
- Incorrect answer penalties
- Skip penalties
- Skip limits
- Combo multipliers
- Streak requirements
- Special card probabilities
- Special card effects
- Answer reveal duration
- Transition duration
- Swipe distance thresholds
- Swipe velocity thresholds
- Timer warning thresholds
- Sound effects
- Music
- Animation intensity
- Visual themes
- Ranking rules
- Tie-breaker rules
- Game modes
- Keyboard shortcuts
- Educational explanations

All values specified in this prompt are DEFAULT PRESET VALUES.

They must remain configurable.

Do not write business logic such as:

if (teamId === 3)
if (teamCount === 8)
if (timeRemaining === 10)
if (question.category === "AI")
if (difficulty === "hard") score += 30

Use metadata and configurable rule definitions.

Engineering constants and necessary validation constraints
may remain in the implementation.

Use stable unique identifiers instead of display names.

Changing a category's Vietnamese name must not break game logic.

Adding a new difficulty level must not require changing source code.

Adding new questions must not require rebuilding the application.

============================================================ 03. DEFAULT CLASSROOM PRESET
============================================================

Create an editable configuration preset called:

"MLN122 - Quẹt 60 - Nhóm 3"

Default course:
MLN122

Default class:
CQ25

Default chapter:
Chương 6

Default organizer:
Nhóm 3

Default subject:
AI và Cách mạng công nghiệp 4.0

Default participating teams:

- Nhóm 1
- Nhóm 2
- Nhóm 4
- Nhóm 5
- Nhóm 6
- Nhóm 7
- Nhóm 8
- Nhóm 9

Default turn duration:
60 seconds.

Default number of turns per team:

1.

Default total classroom game duration:
Approximately 15–20 minutes including transitions,
instructions, and results.

Default gameplay:
One representative from each team plays in front of the class.

Other team members may communicate, discuss, and shout
suggestions to their representative.

No individual player account is required.

No student smartphone is required.

No fixed team size is required.

The game must work correctly with:

- One team for practice
- Two competing teams
- Three teams
- Five teams
- Eight teams
- Twelve teams
- Larger configurable team counts
- Unequal team sizes
- Absent teams
- Late participants
- Teams with only one player

The organizer may be changed.

Never assume Nhóm 3 is always the organizer.

============================================================ 04. CORE GAMEPLAY LOOP
============================================================

Implement the following game flow:

1. Open the game.

2. Display the cinematic welcome screen.

3. Host configures teams and gameplay settings.

4. Host selects the question bank.

5. Host chooses the order of play.

6. Display the first team's introduction.

7. Display the team's representative name if provided.

8. Host or representative presses:

"SẴN SÀNG"

9. Display an animated countdown:

3
2
1
QUẸT!

10. Start the shared team countdown.

11. Reveal the first question preview card.

12. Player decides:

Swipe left:
Reject the card and immediately reveal another card.

Swipe right:
Accept the card and reveal the actual question.

13. Player submits an answer.

14. Evaluate the answer.

15. Display short animated feedback.

16. Update score, statistics, and combo.

17. Automatically reveal another card.

18. Continue until the shared timer expires or the available
    question deck is exhausted.

19. Immediately lock gameplay input.

20. Display the team's turn results.

21. Reveal leaderboard changes.

22. Allow the host to proceed to the next team.

23. Repeat until all participating teams have completed
    their configured turns.

24. Display the final rankings and winner ceremony.

25. Display educational explanations and post-game statistics.

26. Allow the host to export results, replay, or create a new game.

============================================================ 05. GAME STATE MACHINE
============================================================

Implement a robust game state machine.

Suggested states:

- BOOT
- LOADING
- WELCOME
- SETUP
- QUESTION_BANK_SELECTION
- TEAM_SELECTION
- TEAM_INTRO
- READY
- COUNTDOWN
- CARD_PREVIEW
- CARD_DRAGGING
- CARD_REJECTED
- CARD_ACCEPTED
- QUESTION_REVEALED
- ANSWERING
- ANSWER_SUBMITTED
- ANSWER_FEEDBACK
- SPECIAL_CARD
- PAUSED
- TURN_EXPIRED
- TURN_SUMMARY
- LEADERBOARD
- NEXT_TEAM
- FINAL_RESULTS
- EDUCATIONAL_REVIEW
- GAME_COMPLETE

Ensure that only valid state transitions are possible.

Prevent:

- Double answering
- Double skipping
- Duplicate score awards
- Multiple simultaneous card transitions
- Answer selection before the question is revealed
- Changing answers after submission
- Returning to rejected cards without permission
- Submitting after time expires
- Repeating score animations as scoring operations
- Accidentally starting multiple timers
- Accidentally advancing multiple teams
- Losing game progress on refresh

Keep animation state separate from authoritative game state.

An animation must never be responsible for awarding points.

============================================================ 06. THE SWIPE CARD EXPERIENCE
============================================================

This is the most important gameplay interaction.

The swipe experience must feel extremely smooth and satisfying.

Use real gesture interaction.

Support:

- Mouse dragging
- Touch gestures
- Trackpad pointer dragging
- Keyboard shortcuts
- Accessible action buttons

While dragging a card:

- The card follows the pointer smoothly.
- The card rotates slightly based on horizontal displacement.
- The card casts a dynamic shadow.
- The next card becomes more visible.
- The background reacts subtly to the swipe direction.
- The acceptance or rejection stamp becomes more visible.
- The action button on the relevant side becomes highlighted.
- A progress indicator communicates the current swipe threshold.

LEFT SWIPE:

- Red, coral, and pink lighting
- Rejection stamp appears
- Vietnamese label: "BỎ QUA"
- Subtle negative swipe sound
- The card flies away to the left

RIGHT SWIPE:

- Lime green, emerald, and cyan lighting
- Acceptance stamp appears
- Vietnamese label: "NHẬN KÈO"
- Positive swipe sound
- The card transforms into the question view

If the card is released before reaching the threshold:

- Animate the card back to its original position.
- Use realistic spring physics.
- Do not accidentally submit or reject it.

Gesture behavior must consider:

- Swipe distance
- Swipe velocity
- Card dimensions
- Pointer direction
- Screen dimensions
- Reduced motion preferences

Use normalized thresholds relative to card size.

Do not hardcode fixed pixel thresholds for all devices.

Handle pointer cancellation and lost pointer capture properly.

A swipe must remain reliable even if the pointer leaves
the card bounds.

Prevent accidental browser navigation during horizontal gestures.

Preserve normal scrolling outside the interactive card area.

============================================================ 07. CARD STACK VISUALIZATION
============================================================

Display a physical-looking deck of question cards.

Show two or three upcoming card backs behind the current card.

Use:

- Layered depth
- Subtle rotation
- Perspective
- Ambient shadows
- Soft reflections
- Controlled parallax
- Smooth scale transitions
- Spatial separation

When a card is rejected:

The next card should naturally move into the main position.

When a card is accepted:

The selected card should perform a polished 3D flip,
expansion, or transformation to reveal the question.

The transition should be fast enough for a timed party game.

Suggested transition duration:
180–350 milliseconds.

All transition durations must be configurable.

Do not display actual future question content through
the cards behind the current one.

============================================================ 08. QUESTION PREVIEW CARD DESIGN
============================================================

Each preview card should contain:

- Category badge
- Difficulty badge when enabled
- Potential reward when enabled
- Premium original 3D illustration
- Short intriguing Vietnamese title
- Optional teaser text
- Optional card rarity
- Swipe instructions
- Optional deck progression indicator

The preview must NOT reveal:

- Full question text
- Correct answer
- Answer options
- Explanation
- Hidden answer hints

The purpose of the preview is to let players evaluate whether
they want to accept a topic.

Example preview cards:

CARD 1

Category:
Việc làm

Title:
"AI Có Cướp Việc?"

Teaser:
"30 người vào, 8 người ở lại?"

Illustration:
A futuristic robot beside a worried office worker.

CARD 2

Category:
Năng suất lao động

Title:
"Nhanh Gấp 7 Lần?"

Teaser:
"Nghe có vẻ đúng đấy..."

Illustration:
A floating chrome stopwatch surrounded by energy trails.

CARD 3

Category:
Quan hệ sở hữu

Title:
"AI Này Của Ai?"

Teaser:
"Trả tiền rồi thì có được sở hữu không?"

Illustration:
A holographic robotic brain inside a transparent ownership vault.

CARD 4

Category:
Quan hệ phân phối

Title:
"Tiền Về Tay Ai?"

Teaser:
"Sếp vui hay nhân viên vui?"

Illustration:
A premium 3D balance scale with gold coins.

CARD 5

Category:
Quản trị

Title:
"Deadline Dí Tới Nơi"

Teaser:
"Một sai lầm nhỏ, một hợp đồng lớn."

Illustration:
A futuristic alarm clock with dramatic warning lighting.

CARD 6

Category:
Cách mạng công nghiệp

Title:
"Ông Tổ Của Robot"

Teaser:
"Hành trình từ hơi nước đến trí tuệ nhân tạo."

Illustration:
A mechanical steam engine transforming into a robotic arm.

These examples are editable demonstration content.

Do not hardcode these cards into the rendering components.

============================================================ 09. QUESTION REVEAL AND ANSWERING
============================================================

Once the player accepts a card, reveal the question.

The question view must be highly readable on a classroom projector.

Display:

- Category
- Card title
- Full Vietnamese question
- Answer choices
- Remaining time
- Current score
- Optional difficulty indicator
- Optional reward and penalty

The shared timer continues running.

Do not reset or restart the timer.

By default, the player cannot return to the previous card
after accepting it.

Provide a configurable option to allow surrendering an
accepted question with a penalty.

Support multiple answer formats.

FORMAT A — MULTIPLE CHOICE

Support a configurable number of answer options.

Default:
Four options labeled A, B, C, D.

Allow questions with two, three, four, or more options.

Automatically assign visible answer labels.

Randomize answer option positions when enabled.

Store the correct answer using a stable option ID.

Never determine correctness using the original array position
after randomization.

FORMAT B — TRUE OR FALSE

Vietnamese buttons:

"ĐÚNG"
"SAI"

FORMAT C — ORAL ANSWER

The representative answers verbally in front of the class.

The host evaluates the answer using:

- Đúng
- Sai
- Chấp nhận một phần
- Bỏ qua

Allow configurable partial credit.

In oral mode, the correct answer and explanation must remain
hidden from the public projector until the host reveals them.

Provide the correct answer, acceptable keywords,
and grading notes in the private host interface.

FORMAT D — SHORT NUMERIC ANSWER

Support simple numerical answer input.

Allow configurable:

- Units
- Accepted equivalent formats
- Numeric tolerance
- Percentage formatting
- Decimal separators

FORMAT E — MIXED MODE

Allow the game to combine different supported question types.

The host must be able to enable or disable individual
question formats.

Default to the simplest reliable gameplay mode.

============================================================ 10. TIMER SYSTEM
============================================================

The timer is central to the game experience.

Default turn duration:
60 seconds.

The host can change it to any supported positive duration.

Examples:

- 30 seconds
- 45 seconds
- 60 seconds
- 90 seconds
- 120 seconds
- Custom duration

Use a precise deadline-based timer.

Do not implement authoritative timekeeping by subtracting
one second from a variable on every setInterval call.

The timer must remain accurate after:

- Browser tab focus changes
- Temporary rendering delays
- Browser throttling
- Display reconnection
- Frame drops
- Window resizing
- Browser refresh recovery

The countdown starts only after the introductory countdown
finishes.

The timer continues during:

- Card selection
- Card swiping
- Question reading
- Answer discussion
- Answer submission

Default behavior:
Short automatic answer feedback is included in the turn time.

Provide an optional setting to exclude non-interactive
system feedback animations from player time.

Host controls:

- Start
- Pause
- Resume
- Add time
- Remove time
- End turn immediately
- Restart current turn with confirmation
- Restore previous checkpoint

The host may configure timer warning thresholds.

Suggested visual states:

NORMAL:
Cool cyan or lime green.

WARNING:
Amber or orange.

CRITICAL:
Coral red.

FINAL SECONDS:
Controlled urgency animations and countdown sounds.

At exactly zero:

- Reject new answers.
- Reject new swipes.
- Cancel active card dragging.
- Stop pending gameplay transitions.
- Freeze the current score.
- Preserve already submitted valid answers.
- Display the time-expired sequence.

An answer submitted before the deadline must still count
even if the feedback animation finishes after the deadline.

Display time clearly using:

- Large circular progress ring
- Large numerical countdown
- Animated progress segments
- Subtle warning glow
- Optional horizontal remaining-time bar

============================================================ 11. SCORING SYSTEM
============================================================

Implement fully configurable scoring.

DEFAULT CLASSIC MODE:

Correct answer:
+10 points

Incorrect answer:
0 points

Rejected preview card:
0 points

No combo bonus by default.

DEFAULT COMPETITIVE MODE:

Easy question:
+10 points

Medium question:
+20 points

Hard question:
+30 points

Incorrect answer:
Configurable penalty.

Rejected card:
Configurable penalty or no penalty.

Support:

- Positive scoring
- Negative scoring
- Minimum score
- Maximum score
- Optional negative balances
- Difficulty multipliers
- Category multipliers
- Combo multipliers
- Special card modifiers
- Partial credit
- Host manual score adjustment

Provide a score breakdown after every answer.

Example:

Correct answer:
+20

Combo bonus:
+5

Total gained:
+25

Do not apply any scoring effect twice.

Maintain an immutable answer history and a reversible
score adjustment ledger.

The host can correct an incorrectly graded oral answer
without resetting the entire session.

============================================================ 12. OPTIONAL COMBO AND STREAK SYSTEM
============================================================

Create a configurable combo system.

This system must be optional.

Example default configuration:

2 consecutive correct answers:
Combo x1.2

3 consecutive correct answers:
Combo x1.5

5 consecutive correct answers:
Combo x2

The host can modify:

- Required streak length
- Score multiplier
- Flat bonus amounts
- Maximum multiplier
- Combo expiration
- Whether an incorrect answer breaks the combo
- Whether a skipped card breaks the combo
- Whether a timeout resets the combo

Visual combo feedback:

- Animated streak indicator
- Energy meter
- Glowing multiplier
- Escalating sound effects
- Short particle bursts
- Increasing visual intensity

Suggested Vietnamese messages:

"KHỞI ĐỘNG!"
"ĐANG VÀO FORM!"
"QUÁ MƯỢT!"
"KHÔNG THỂ CẢN!"
"TRÙM KIẾN THỨC!"
"ĐỈNH NÓC!"
"COMBO HỦY DIỆT!"

These messages must be configurable.

Do not allow combo calculations to create runaway scores
without a configurable cap.

============================================================ 13. OPTIONAL SPECIAL CARDS
============================================================

Implement an optional special card system.

It must be disabled by default in Classic Mode.

Special cards should add excitement without making the game
unnecessarily complicated.

All special cards must be configurable through a data-driven
effect system.

Examples:

SPECIAL CARD 1:
"SIÊU LIKE"

Effect:
Double the reward of the next correctly answered question.

Visual:
A floating metallic blue star surrounded by energy rings.

SPECIAL CARD 2:
"THÊM GIỜ"

Effect:
Add 5 seconds to the current turn.

Visual:
A glowing crystal stopwatch.

SPECIAL CARD 3:
"LÁ CHẮN"

Effect:
Prevent the next incorrect answer penalty.

Visual:
A holographic energy shield.

SPECIAL CARD 4:
"50/50"

Effect:
Remove incorrect answer options from an eligible question.

Never remove the correct answer.

SPECIAL CARD 5:
"CÂU HỎI VÀNG"

Effect:
A higher-value question with a configurable reward.

Visual:
A premium golden card with cinematic lighting.

SPECIAL CARD 6:
"ĐƯỢC ĂN CẢ"

Effect:
A high-risk question with configurable reward and penalty.

SPECIAL CARD 7:
"CỨU TRỢ ĐỒNG ĐỘI"

Effect:
Allow a designated teammate to take over or support the response.

The host can configure:

- Enabled status
- Activation behavior
- Probability
- Maximum appearances per team
- Maximum appearances per game
- Eligibility conditions
- Effect strength
- Duration
- Visual theme
- Sound effect

Do not hardcode special card behavior by its display name.

Use reusable generic effects.

Provide fairness controls so that one team does not receive
significantly more valuable special cards because of random luck.

Support equalized special card distribution across teams.

Provide a configurable maximum amount of additional time.

============================================================ 14. QUESTION BANK MANAGEMENT
============================================================

IMPORTANT:

The full academic question bank will be created later.

For now, implement the complete question bank management
system and provide approximately 12–20 high-quality sample
questions for demonstrating gameplay.

Do not spend most of the implementation effort generating
hundreds of academic questions.

Focus on the game experience and the ability to import
a large external question bank later.

Question management must support:

- Create question
- Edit question
- Delete question
- Duplicate question
- Enable question
- Disable question
- Search
- Filter by category
- Filter by difficulty
- Filter by question type
- Filter by tags
- Bulk edit
- Bulk selection
- Import
- Export
- Preview card front
- Preview card back
- Preview animations
- Upload custom artwork
- Assign existing artwork
- Add explanations
- Add source references
- Add host grading notes
- Validate answers
- Detect duplicate questions
- Detect malformed records

Supported import formats:

- JSON
- CSV
- XLSX

Provide downloadable import templates.

Support UTF-8 Vietnamese text correctly.

The question bank must scale to at least several hundred
questions without requiring changes to source code.

Suggested question schema:

{
"id": "question-001",
"title": "AI Có Cướp Việc?",
"teaser": "30 người vào, 8 người ở lại?",
"categoryId": "employment",
"difficultyId": "medium",
"type": "multiple-choice",
"question": "ArtPulse giảm số nhân sự cần thiết cho một chiến dịch từ 30 xuống 8 người. Có thể khẳng định điều gì?",
"options": [
{
"id": "opt-1",
"text": "22 người chắc chắn bị sa thải"
},
{
"id": "opt-2",
"text": "Nhu cầu nhân sự của chiến dịch giảm khoảng 73,3%"
},
{
"id": "opt-3",
"text": "Lợi nhuận chắc chắn tăng 70%"
},
{
"id": "opt-4",
"text": "AI đã thay thế hoàn toàn con người"
}
],
"correctOptionIds": ["opt-2"],
"explanation": "Việc giảm nhân sự cho một chiến dịch chưa đủ để kết luận số người bị sa thải.",
"illustrationId": "robot-employment",
"tags": ["AI", "ArtPulse", "Việc làm"],
"source": {
"type": "presentation",
"reference": "ArtPulse - Slide 6"
},
"enabled": true
}

Support question-specific scoring overrides.

Support optional image-based questions.

Support flexible answer counts.

Provide validation errors with row numbers when importing files.

Allow users to fix invalid records before committing an import.

Never silently discard invalid questions.

============================================================ 15. QUESTION DISTRIBUTION AND FAIRNESS
============================================================

Implement a robust question distribution engine.

The game will be played sequentially in front of a classroom.

Students from later teams may observe previous questions.

Therefore, repeated questions can create an unfair advantage.

Support these distribution modes:

MODE A:
Unique questions across the entire game.

MODE B:
Unique questions within each team's turn.

MODE C:
Balanced equivalent decks for every team.

MODE D:
Fully random questions.

MODE E:
Host-selected custom decks.

MODE F:
Category-based rounds.

The recommended competitive mode is balanced decks with
no repeated questions across teams when sufficient questions
are available.

Balance question decks based on:

- Number of teams
- Estimated cards per minute
- Difficulty distribution
- Category distribution
- Potential maximum score
- Special card value
- Approximate reading length
- Question type

Create a question bank readiness indicator.

Display:

- Total enabled questions
- Number of participating teams
- Expected cards per team
- Estimated minimum required questions
- Recommended question bank size
- Estimated duplicate risk
- Category coverage
- Difficulty balance

Example:

8 teams
Estimated 12 preview cards per team

Minimum expected question capacity:
96 cards.

Recommended capacity with reserve:
144 cards.

These are configurable estimates, not fixed assumptions.

If there are not enough questions:

- Warn the host before the game starts.
- Explain which distribution modes are possible.
- Allow the host to choose a fallback policy.
- Allow demonstration mode with overlapping decks.

Do not silently change the host's selected fairness policy.

Prevent rapid skipping from exhausting the entire classroom's
question bank before later teams can play.

Reserve adequate deck capacity for future teams.

Provide configurable exhaustion behavior:

- End current turn
- Draw from reserve pool
- Allow previously skipped cards to return
- Allow cross-team repetition
- Ask the host to choose

Never award points twice for the same answered question
during a turn unless a specific replay rule explicitly allows it.

Use seeded deterministic randomization for testing and rehearsal.

============================================================ 16. TEAM MANAGEMENT
============================================================

Build a complete flexible Team Manager.

Each team may contain:

- Stable unique ID
- Display name
- Team number
- Custom color
- Custom icon
- Custom avatar
- Optional representative name
- Optional member count
- Optional member list
- Participation status
- Starting score
- Current score
- Current turn
- Completed turns
- Correct answer count
- Incorrect answer count
- Skipped count
- Accuracy
- Best combo
- Remaining time
- Question history
- Notes

Host functionality:

- Add a team
- Remove a team
- Archive a team
- Rename a team
- Disable absent teams
- Reactivate a team
- Edit team colors
- Assign avatars
- Enter representative names
- Reorder teams by drag-and-drop
- Randomize team order
- Skip an absent team
- Return an absent team to the queue
- Add a late team
- Correct scores
- Restart a team's turn
- Review previous results

Preserve recorded history when a team is disabled.

Do not permanently delete completed team results without
clear confirmation.

Provide a quick attendance setup.

The host should be able to configure the participating teams
within approximately 30 seconds.

Players do not need individual accounts.

The same local device can be passed between representatives.

============================================================ 17. GAME MODES
============================================================

Provide editable game presets.

MODE 1:
CLASSIC — QUẸT 60

- 60 seconds per team
- Swipe left to skip
- Swipe right to answer
- Correct answer +10
- Incorrect answer 0
- Unlimited skips
- No special cards
- No combo multiplier

MODE 2:
COMPETITIVE — ĐẤU TRƯỜNG TRI THỨC

- Difficulty-based rewards
- Incorrect answer penalties
- Balanced question distribution
- Limited skips
- Optional combo system
- No random advantage cards

MODE 3:
PARTY — QUẸT TUNG NÓC

- Fun card titles
- Special cards
- Combo effects
- Surprise bonuses
- Dramatic sounds
- Entertaining reactions

MODE 4:
ORAL — HỎI NHANH ĐÁP GỌN

- Player accepts a card
- Question appears on projector
- Player answers verbally
- Host evaluates correctness
- Correct answers remain private until revealed

MODE 5:
PRACTICE — LUYỆN TẬP

- No competitive ranking requirement
- Optional unlimited time
- Immediate explanations
- Repeat incorrect questions
- Topic filtering

MODE 6:
CUSTOM — TÙY CHỈNH

Allow the host to combine supported settings freely.

All game modes should be configuration presets built on top
of the same game engine.

Do not implement separate duplicated engines for each mode.

============================================================ 18. CREATIVE DIRECTION
============================================================

THIS IS A HIGH-PRIORITY REQUIREMENT.

The website must look visually spectacular.

I want a modern, premium, polished, immersive game show.

The website must feel like a professionally designed digital
entertainment product.

Avoid generic classroom quiz aesthetics.

Avoid basic Bootstrap interfaces.

Avoid generic SaaS dashboards.

Avoid retro pixel art.

Avoid cheap-looking gradients.

Avoid random decorative emojis as final assets.

Avoid generic cards with plain text and no visual storytelling.

Avoid visual designs that look automatically generated.

CREATIVE DIRECTION:

PREMIUM 3D

- LIQUID GLASS
- HOLOGRAPHIC COLLECTIBLE CARDS
- CINEMATIC GAME SHOW
- MODERN SWIPE INTERACTION
- FUTURISTIC VIETNAMESE POP CULTURE

The visual identity should feel playful, energetic, luxurious,
and futuristic.

Imagine a combination of:

- A premium collectible card experience
- A professional esports broadcast
- A futuristic AI technology exhibition
- A polished social discovery application
- A modern interactive university game show

Create an original design.

The application should be visually impressive when projected
onto a large screen in front of a classroom.

Prioritize:

- Strong visual hierarchy
- Beautiful original illustrations
- Sophisticated materials
- Vibrant controlled colors
- Cinematic lighting
- Excellent typography
- Fluid interactions
- Satisfying animations
- Professional audio feedback
- Clear Vietnamese text

============================================================ 19. COLOR PALETTE AND DESIGN TOKENS
============================================================

Recommended primary theme:

Midnight Black:
#070A12

Deep Space Navy:
#0D1021

Electric Violet:
#8257FF

Electric Cyan:
#00E5FF

Lime Green:
#B7FF58

Hot Pink:
#FF4D85

Coral Red:
#FF5268

Champagne Gold:
#FFD580

Ice White:
#F4F7FF

Titanium Silver:
#BFC8E5

Use a dark cinematic environment.

Use lime green and emerald for accepted cards and correct
answers.

Use coral and pink for rejected cards and incorrect answers.

Use violet and cyan for technology categories.

Use gold for bonus cards and winning moments.

Create a reusable design token system.

Allow the host to change themes.

Support:

- Midnight Neon
- Violet Hologram
- Liquid Chrome
- Cyber Luxury
- Custom colors

Each question category may have a separate configurable
gradient and illustration style.

Use restrained color composition.

Do not display every neon color at the same time.

============================================================ 20. ORIGINAL 3D MASCOT
============================================================

Create an original recurring AI mascot for the game.

Default mascot name:

"QUẸT BOT"

Character design:

- A small friendly futuristic AI robot
- Rounded premium ceramic body
- Polished white and titanium surfaces
- Glossy black digital face
- Expressive cyan or emerald LED eyes
- Small floating antenna
- Articulated robotic hands
- Subtle holographic details
- Charming personality
- Modern collectible designer-toy appearance

The mascot must be original.

The mascot should have several visual reactions:

- Idle
- Happy
- Excited
- Confused
- Nervous
- Shocked
- Disappointed
- Celebrating
- Thinking
- Sleeping
- Panicking during the final seconds

The mascot can appear on preview cards, the welcome screen,
feedback animations, empty states, and the victory screen.

Each animation should communicate personality.

Examples:

Correct answer:
Mascot celebrates and shows a thumbs-up.

Incorrect answer:
Mascot looks confused or displays an error expression.

Skipped card:
Mascot waves goodbye.

Five seconds remaining:
Mascot panics dramatically.

High combo:
Mascot becomes surrounded by glowing energy.

Final victory:
Mascot lifts a golden trophy.

Create actual original visual assets.

Prefer optimized original 3D models, procedural geometry,
or high-quality locally rendered 3D illustrations.

Avoid using the exact same static robot image with only
different background colors for every card.

Use distinct poses, props, scenes, and illustrations.

============================================================ 21. THREE-DIMENSIONAL GRAPHICS
============================================================

Use suitable modern web graphics technology.

Possible stack:

- Three.js
- React Three Fiber
- Drei
- WebGL2
- GSAP
- Motion
- GLSL shaders
- GLTF / GLB models
- HDR lighting
- Procedural geometry
- Optimized pre-rendered 3D assets

Do not install multiple expensive libraries without a clear need.

The game should include believable depth and premium materials.

Material library:

- Polished chrome
- Brushed titanium
- Frosted glass
- Iridescent holographic foil
- Clear crystal
- Glossy ceramic
- Champagne gold
- Translucent acrylic
- Emissive neon
- Reflective black glass

Use:

- Physically inspired highlights
- Soft shadows
- Ambient occlusion
- Subtle reflections
- Controlled glow
- Fresnel effects
- Realistic bevels
- Surface depth
- Environment lighting
- Chromatic highlights
- Light sweeps across collectible cards

Create category-specific visual assets.

Suggested assets:

AI:
A glowing neural network enclosed inside a crystal sphere.

Human labor:
A stylized Vietnamese office worker or industrial worker.

Industrial Revolution:
A detailed metallic mechanical gear and robotic arm.

Productivity:
A chrome stopwatch with speed trails.

Ownership:
A transparent digital vault with a floating key.

Distribution:
A futuristic balance scale with gold coins.

Management:
A holographic control console.

Employment:
A robot and a human collaborating on a project.

Education:
A futuristic graduation cap and digital knowledge core.

ArtPulse:
A holographic poster design studio.

Each default academic category should receive a meaningful
visual representation.

Support custom image and artwork assignment through the
question editor.

Provide attractive procedural fallback artwork for new
categories that do not have custom assets.

Do not allow visual effects to interfere with gameplay.

============================================================ 22. SCREEN 01 — CINEMATIC WELCOME
============================================================

Design an immersive welcome screen.

Background:

- Deep midnight environment
- Rich violet atmospheric lighting
- Soft volumetric light
- Floating glass question cards
- Original AI mascot
- Subtle holographic particles
- Reflections
- Premium 3D typography

Main title:

QUẸT 60

The number 60 should have a distinctive premium metallic
or luminous visual treatment.

Tagline:

"Quẹt đúng kiến thức, ghép đôi với điểm số."

Display:

- Bắt đầu trò chơi
- Chơi thử
- Thiết lập
- Ngân hàng câu hỏi
- Hướng dẫn
- Bật âm thanh

Suggested intro animation:

1. Floating particles appear.
2. Several 3D cards fly into the scene.
3. The AI mascot emerges from behind the cards.
4. The mascot swipes one card away.
5. The metallic QUẸT 60 logo appears.
6. A light sweep passes across the logo.
7. The primary start button becomes available.

Allow the intro to be skipped.

Keep the intro independent of game time.

============================================================ 23. SCREEN 02 — TEAM INTRODUCTION
============================================================

Before each turn, create a dramatic player introduction.

Display:

"ĐẾN LƯỢT"

"NHÓM 5"

Optional representative:

"Nguyễn Văn A"

Show:

- Team logo
- Team color
- Current position
- Team avatar
- Turn duration
- Selected game mode
- Available special abilities

Use:

- Large animated typography
- Spotlight lighting
- Animated glass badge
- Floating card stack
- Team-colored particles
- Short introduction music

Primary call to action:

"SẴN SÀNG"

After the player confirms readiness:

Display a dramatic countdown.

3
2
1
QUẸT!

Then immediately start gameplay.

============================================================ 24. SCREEN 03 — MAIN GAMEPLAY
============================================================

Design the main game screen for classroom projection.

Preferred desktop layout:

LEFT AREA — PLAYER STATUS

- Current team name
- Representative name if available
- Team avatar
- Large circular countdown
- Current score
- Correct answer count
- Incorrect answer count
- Skipped count
- Combo indicator

CENTER AREA — HERO CARD

The active swipe card should be the largest and most visually
important element on the screen.

Display:

- Question category
- Difficulty
- Potential reward
- Large 3D illustration
- Intriguing question title
- Optional teaser
- Animated card stack

Below the card:

Large rejection button:
"BỎ QUA"

Large acceptance button:
"TRẢ LỜI"

Use recognizable original icons.

The left button should feel red or pink.

The right button should feel green or lime.

Provide subtle keyboard shortcut hints.

RIGHT AREA — COMPETITION

- Live leaderboard
- Participating teams
- Team logos
- Current scores
- Current team highlight
- Rank movements
- Completed turn indicators

TOP NAVIGATION:

- Compact QUẸT 60 logo
- Course name
- Turn progress
- Sound control
- Fullscreen
- Help
- Host settings where permitted

Avoid clutter.

Use large, clean, legible typography.

The main card should command immediate attention.

Support dynamic team counts.

Implement responsive layouts for:

- 1920x1080
- 1600x900
- 1366x768
- 1280x720
- 1024x768
- Tablets
- Portrait phones
- Landscape phones

On narrow screens:

- Prioritize timer, card, and answer controls.
- Collapse secondary statistics.
- Keep the leaderboard accessible.
- Avoid horizontal page scrolling.
- Respect safe-area insets.

Ensure the active card fits within the usable viewport whenever
reasonable.

============================================================ 25. SCREEN 04 — QUESTION VIEW
============================================================

After a successful right swipe, transition from the collectible
card to the question view.

Use a polished card flip or expansion.

Display:

- Question category
- Question title
- Full question in large typography
- Large answer tiles
- Remaining time
- Possible reward
- Active combo or modifier
- Relevant image when provided

Answer options must be highly readable and easy to select.

Provide:

- Hover state
- Keyboard focus
- Press animation
- Selected state
- Correct state
- Incorrect state
- Disabled state

Correct answer feedback:

- Emerald glow
- Positive sound
- Score increase animation
- Mascot celebration
- Configurable short feedback message

Incorrect answer feedback:

- Coral highlight
- Controlled shake
- Correct option highlight if enabled
- Short sound
- Mascot reaction
- Configurable message

Default feedback examples:

Correct:

"CHUẨN LUÔN!"
"QUÁ MƯỢT!"
"ĐÚNG BÀI!"
"KIẾN THỨC ĐẦY MÌNH!"
"AI CŨNG PHẢI NỂ!"

Incorrect:

"ỦA ALO?"
"HƠI SAI RỒI NHA!"
"AI CŨNG CÓ LÚC HALLUCINATION!"
"KIẾN THỨC ĐÃ RỜI KHỎI NHÓM!"
"THỬ LẠI Ở CÂU SAU!"

Keep humor friendly and appropriate for a classroom.

Allow the host to disable humorous responses.

The game must automatically progress without requiring
unnecessary confirmation clicks.

============================================================ 26. SCREEN 05 — TURN SUMMARY
============================================================

When the timer reaches zero:

- Lock gameplay input.
- Stop the timer.
- Play the time-expired sound.
- Display a short dramatic ending animation.
- Reveal the team's performance.

Display:

"HẾT GIỜ!"

Team name

Final score

Correct answers

Incorrect answers

Skipped cards

Unanswered accepted cards

Accuracy

Best combo

Average response time

Questions encountered

Current leaderboard position

Use animated numerical counters.

Show a visual breakdown of results.

Include:

- Xem lại câu hỏi
- Điều chỉnh điểm
- Nhóm tiếp theo
- Xem bảng xếp hạng
- Chơi lại lượt này

Host-only actions must remain private where appropriate.

============================================================ 27. SCREEN 06 — LEADERBOARD
============================================================

Build a real-time animated leaderboard.

Include:

- Team color
- Team logo
- Team name
- Total score
- Accuracy
- Rank
- Rank change
- Completed status
- Active status

Animate teams moving up and down naturally.

Use layout interpolation rather than instantly replacing
the entire ranking list.

Show:

- Golden treatment for first place
- Silver treatment for second place
- Bronze treatment for third place
- Distinct highlight for the active team

Support arbitrary team counts.

Do not assume exactly eight teams.

Support ties correctly.

Allow configurable ranking methods:

- Highest total score
- Highest correct answer count
- Highest accuracy
- Lowest average response time
- Custom weighted ranking

Default winning condition:
Highest total score.

Optional tie-breakers:

- More correct answers
- Higher accuracy
- Fewer skips
- Faster average response time
- Sudden-death question
- Shared victory

Do not break ties randomly unless explicitly configured.

============================================================ 28. SCREEN 07 — FINAL VICTORY CEREMONY
============================================================

Create a cinematic final award ceremony.

Visual environment:

- Futuristic stage
- Dark reflective floor
- Floating glass podiums
- Metallic gold and silver materials
- Animated spotlights
- Luminous particles
- Premium 3D trophy
- Mascot celebration
- Controlled confetti
- Digital fireworks

Suggested reveal sequence:

1. Reveal completed game statistics.
2. Reveal lower rankings.
3. Introduce the top finalists.
4. Reveal third place.
5. Reveal second place.
6. Build suspense.
7. Reveal first place.
8. Elevate the champion podium.
9. Reveal a rotating golden trophy.
10. Play victory music.
11. Trigger celebration effects.

Display:

"NHÀ VÔ ĐỊCH QUẸT 60"

Winner name

Total score

Best combo

Accuracy

Optional representative name

The podium must correctly adapt to:

- One team
- Two teams
- Three teams
- More teams
- Shared rankings
- Multiple winners

Allow the host to skip or replay celebration animations.

============================================================ 29. ACHIEVEMENTS AND FUN AWARDS
============================================================

Provide optional post-game awards.

Examples:

"Ông Hoàng Quẹt Phải"
Most accepted questions.

"Thánh Né Câu Hỏi"
Most skipped cards.

"Chiến Thần Deadline"
Correct answers submitted near the deadline.

"Nhà Tiên Tri"
Highest accuracy with a configurable minimum answer count.

"Combo Hủy Diệt"
Highest correct answer streak.

"AI Chạy Bằng Cơm"
Fastest valid responses.

"Trùm Kiến Thức"
Most correct answers.

"Vua Lật Kèo"
Largest verified improvement in rank.

"Quẹt Không Trượt Phát Nào"
Perfect accuracy with a minimum number of attempts.

All achievements must be configurable.

Avoid awarding achievements based on unavailable data.

Award titles should be friendly and entertaining.

Allow manual awards selected by the host.

============================================================ 30. HOST DASHBOARD
============================================================

Build a complete private administration system.

Navigation:

- Tổng quan
- Phiên chơi
- Danh sách nhóm
- Thứ tự thi đấu
- Ngân hàng câu hỏi
- Chủ đề
- Độ khó
- Bộ thẻ
- Cấu hình điểm
- Cấu hình thời gian
- Combo
- Thẻ đặc biệt
- Giao diện
- Âm thanh
- Bảng xếp hạng
- Lịch sử trả lời
- Thành tựu
- Sao lưu
- Cài đặt

The host dashboard should prioritize ease of operation.

All major gameplay settings must be editable through forms.

Provide sensible Vietnamese labels and helper descriptions.

Provide preset management:

- Create preset
- Save preset
- Duplicate preset
- Import preset
- Export preset
- Restore default preset
- Preview preset

Provide live controls:

- Bắt đầu
- Tạm dừng
- Tiếp tục
- Cộng thời gian
- Trừ thời gian
- Chấm đúng
- Chấm sai
- Bỏ qua
- Điều chỉnh điểm
- Chuyển nhóm
- Kết thúc lượt
- Kết thúc game

Include confirmation for destructive actions.

Allow quick access to frequent operations through keyboard
shortcuts.

Show a clear warning when a live configuration change would
invalidate the current deck, timer, or scoring history.

Apply safe changes immediately where appropriate.

Apply incompatible changes to future turns or new sessions.

============================================================ 31. HOST AND PROJECTOR ARCHITECTURE
============================================================

Support two operation modes.

MODE A — SINGLE SCREEN

A single laptop or browser window runs the game.

The representative interacts directly using:

- Mouse
- Touch
- Keyboard

The projector mirrors the game.

The host may control gameplay through a compact control bar
or keyboard shortcuts.

MODE B — DUAL SCREEN

The laptop uses Extended Display.

Screen 1:
Private Host Dashboard.

Screen 2:
Public Projector Display.

The two screens must synchronize in real time.

Suggested routes:

/host

/display/:sessionId

/play/:sessionId

The public display must not expose:

- Administrative controls
- Hidden answers
- Private grading notes
- Upcoming question content
- Secret special card outcomes
- Host credentials

Allow the host to enable an interactive player screen for
the representative.

In oral mode, the private host screen should show the
correct answer while the public screen displays only
the question.

Implement synchronization with a local authoritative server,
WebSockets, or another suitable reliable mechanism.

For a standalone offline build, use appropriate local-window
synchronization and explicitly document any limitations.

Do not treat client-side hiding as true access control.

============================================================ 32. AUDIO EXPERIENCE
============================================================

Sound design is an important part of the game.

Create premium, playful electronic sound effects.

Required sound events:

- Application startup
- Welcome screen ambience
- Button hover
- Button press
- Card pickup
- Card dragging threshold
- Swipe left
- Swipe right
- Card flip
- New question
- Correct answer
- Incorrect answer
- Score increase
- Score decrease
- Combo activation
- Special card reveal
- Timer warning
- Last five seconds
- Time expired
- Team introduction
- Leaderboard movement
- Winner announcement
- Victory celebration

Provide background music suitable for:

- Welcome screen
- Normal gameplay
- High-tension final seconds
- Leaderboard
- Victory ceremony

Use original, generated, or appropriately licensed sounds.

Bundle required audio locally.

If audio assets are unavailable, implement original procedural
audio with Web Audio API.

Implement:

- Master volume
- Music volume
- Effect volume
- Individual event sound previews
- Mute
- Sound upload
- Disable specific sound categories
- Music crossfade
- Automatic volume ducking
- Audio test

Respect browser autoplay restrictions.

Provide an explicit user interaction to initialize audio.

Prevent duplicate audio when the host and projector are
open simultaneously.

============================================================ 33. KEYBOARD AND INPUT CONTROLS
============================================================

Default controls:

Left Arrow:
Reject current preview card.

Right Arrow:
Accept current preview card.

A:
Choose answer A.

B:
Choose answer B.

C:
Choose answer C.

D:
Choose answer D.

1, 2, 3, 4:
Alternative answer controls.

Space:
Start, pause, or resume according to the current game state.

Enter:
Confirm a valid current action.

Escape:
Close a modal or exit a non-critical overlay.

F:
Fullscreen toggle.

M:
Mute toggle.

N:
Next team when permitted.

Host-only oral grading shortcuts:

Y:
Correct answer.

X:
Incorrect answer.

All shortcuts should be configurable.

Prevent shortcuts from triggering when the user is editing:

- Text fields
- Number fields
- Question content
- Dropdown selections
- Configuration forms
- Search fields

Prevent repeated keydown events from triggering duplicate
game actions.

Support simultaneous mouse and keyboard input safely.

============================================================ 34. SESSION PERSISTENCE AND RECOVERY
============================================================

The game will be used in a live university presentation.

Reliability is extremely important.

Persist:

- Game presets
- Team information
- Question bank
- Current game session
- Current team
- Turn progress
- Question deck order
- Current question
- Current score
- Answer history
- Combo state
- Special card state
- Current timer
- Completed turns
- Leaderboard
- Application settings

Provide:

- Automatic save
- Manual save
- Session export
- Session import
- Recovery after refresh
- Recovery after accidental window closure
- Restore last game
- Restart current team
- Reset entire game with confirmation
- Archive completed games

Store game state using an appropriate solution such as:

- IndexedDB
- SQLite
- Local database
- Local storage for lightweight settings

Do not use localStorage for unnecessarily large binary assets.

When recovering from an unexpected interruption,
allow the host to resume from a paused checkpoint.

Prevent automatic score duplication during recovery.

============================================================ 35. FAIR PLAY AND ANTI-CHEAT
============================================================

Implement fair-play protections appropriate for a classroom.

Required protections:

- Prevent duplicate answers.
- Prevent multiple score submissions.
- Prevent swiping after timeout.
- Prevent accepting more than one card simultaneously.
- Prevent revisiting rejected cards without an enabled rule.
- Prevent answer modification after submission.
- Validate administrative actions.
- Keep an answer history.
- Keep a score correction history.
- Record suspicious or invalid interaction attempts.

Optional features:

- Detect when the active player window loses visibility.
- Record when a player exits fullscreen.
- Record unusual repeated interactions.
- Warn the host of unexpected window changes.

These events are indicators only.

Do not automatically conclude that a player cheated because
the browser lost focus.

In dual-screen mode, distinguish authorized host interaction
from player window activity.

Avoid collecting unnecessary personal information.

Do not require camera access, microphone access,
or invasive monitoring.

============================================================ 36. TECHNICAL ARCHITECTURE
============================================================

Preferred frontend stack:

- React
- TypeScript
- Vite
- Tailwind CSS
- Motion
- Zustand
- @use-gesture/react or an equivalent gesture system

Preferred 3D stack:

- Three.js
- React Three Fiber
- Drei
- Optimized GLB assets
- Appropriate shaders and lighting

Preferred backend when needed:

- Node.js
- TypeScript
- Fastify or Express
- Socket.IO
- SQLite

Validation:

- Zod or equivalent

Testing:

- Vitest
- Playwright

You may choose alternative technologies if they provide a clear
engineering or reliability advantage.

Keep the architecture modular.

Separate:

- Game engine
- State machine
- Timer engine
- Scoring engine
- Question distribution engine
- Gesture engine
- Animation system
- Sound manager
- Asset manager
- Session persistence
- Configuration schemas
- Host UI
- Projector UI
- Player UI
- Import/export services
- Statistics and achievements

Use strongly typed data models.

Use pure functions for scoring and game rule calculations
where practical.

Avoid unnecessary use of any.

Do not combine the entire application into one unmaintainable
React component.

Provide a clean project structure.

Suggested structure:

src/
app/
assets/
components/
cards/
controls/
leaderboard/
timer/
feedback/
mascot/
three/
screens/
welcome/
setup/
gameplay/
results/
host/
projector/
engine/
game/
timer/
scoring/
questions/
effects/
gestures/
achievements/
stores/
services/
audio/
animations/
shaders/
themes/
schemas/
types/
utils/
data/
presets/
sample-questions/
tests/

This structure is illustrative and may be improved.

============================================================ 37. OFFLINE SUPPORT
============================================================

The game must support local classroom operation.

Do not require:

- Paid APIs
- External AI services
- Cloud subscriptions
- External authentication
- Student accounts
- Continuous internet access
- Mandatory external CDNs

Bundle necessary fonts, audio, images, models, and scripts
locally.

Provide two distribution options where feasible.

OPTION 1:
Full local web application.

Includes:

- Host Dashboard
- Projector synchronization
- Complete game engine
- Local persistence
- Question bank management

OPTION 2:
Standalone offline HTML edition.

Includes:

- Core gameplay
- Team configuration
- Swipe interaction
- Shared countdown
- Answer evaluation
- Scoreboard
- Local question import
- Session progress
- Essential visual assets
- Essential sounds

The standalone edition should open by double-clicking the
HTML file without requiring Node.js where technically feasible.

If some advanced features require a local server, clearly
document those limitations.

Do not silently remove core gameplay from the offline edition.

============================================================ 38. PERFORMANCE OPTIMIZATION
============================================================

The game must run on ordinary university laptops.

Provide graphics presets:

ULTRA
HIGH
MEDIUM
LOW
SAFE MODE

Implement:

- Adaptive graphics quality
- Asset preloading
- Lazy loading
- Texture optimization
- GPU resource disposal
- Shared materials
- Geometry optimization
- Instanced rendering where appropriate
- Efficient animation scheduling
- Reduced postprocessing on weaker devices
- Automatic fallback when WebGL is unavailable

Prioritize responsive card dragging and timer accuracy.

A visually expensive background must never cause an accepted
answer to be lost.

Avoid unnecessary React rerenders on every animation frame.

Use GPU-friendly transforms for card movement.

Do not reload the entire card deck on every swipe.

Preload upcoming assets responsibly.

Aim for smooth 60 FPS interaction on capable devices.

Provide a functional 30 FPS or lightweight fallback experience
on weaker hardware.

Do not claim performance results without measuring them.

Support reduced motion preferences.

Avoid aggressive flashing or unnecessary screen shaking.

============================================================ 39. QUESTION BANK DEMO CONTENT
============================================================

Create only a small sample question bank for initial testing.

Use Vietnamese content.

Include topics such as:

- Four industrial revolutions
- Industry 3.0 versus Industry 4.0
- Artificial intelligence
- Generative AI
- Productive forces
- Means of labor
- Objects of labor
- Human labor
- Ownership
- Organization and management
- Distribution of economic benefits
- Technological unemployment
- Workforce reskilling
- AI hallucinations
- Technology dependence
- Corporate governance
- ArtPulse case study

Use the following ArtPulse scenario:

Before AI:

30 employees assigned to a campaign.
21 calendar days.
50 posters.
5 television commercials.
100% baseline production cost.

After AI:

8 employees assigned to the campaign.
3 calendar days.
50 posters.
5 television commercials.
30% of baseline production cost.

Important academic distinctions:

- The campaign completion speed increased sevenfold.
- Calendar duration decreased by approximately 85.7%.
- Required campaign staffing decreased by approximately 73.3%.
- Production cost decreased by 70%.
- These values alone do not establish the actual dismissal rate.
- Reduced project staffing does not necessarily mean that
  22 employees were dismissed.
- Hourly labor productivity requires information about total
  working hours and comparable product quality.
- A 70% reduction in cost does not automatically mean a 70%
  increase in profit.
- Renting an AI platform does not automatically transfer
  ownership of the AI system.

Make each sample card title intriguing and entertaining.

Keep questions short enough for a fast-paced timed game.

Do not invent academic source page numbers.

Clearly label fictional scenarios and sample questions.

The full academic question bank will be provided separately
in the future.

============================================================ 40. DEMO AND REHEARSAL MODE
============================================================

Implement a dedicated practice system.

The host must be able to test the game before class without
creating real team results.

Provide:

- Demo teams
- Sample questions
- Shortened timer
- Simulated swipes
- Simulated answers
- Simulated score changes
- Preview every card type
- Preview every category illustration
- Preview combo effects
- Preview special cards
- Preview countdown
- Preview winner ceremony
- Test audio
- Test fullscreen
- Test projector synchronization

Demo data must remain separate from real game sessions.

Provide a readiness checklist:

- Question bank loaded
- Participating teams configured
- Sufficient questions available
- Timer configured
- Scoring configured
- Audio initialized
- Graphics quality selected
- Projector ready
- Backup available

============================================================ 41. TESTING REQUIREMENTS
============================================================

You must test the implementation thoroughly.

Write unit tests for:

- State transitions
- Countdown accuracy
- Shared time across multiple cards
- Timer pause and resume
- Exact deadline submissions
- Swipe acceptance
- Swipe rejection
- Interrupted gestures
- Duplicate submissions
- Answer correctness
- Answer randomization
- Score calculation
- Combo calculation
- Special card effects
- Deck generation
- Question uniqueness
- Category distribution
- Team count changes
- Tie handling
- Session persistence
- Session recovery
- Question import validation

Write integration tests for:

- Creating a game
- Starting a team turn
- Skipping a question
- Accepting a question
- Answering correctly
- Answering incorrectly
- Timing out while dragging
- Timing out while answering
- Answering immediately before timeout
- Pausing during an animation
- Transitioning to another team
- Running multiple turns
- Finishing a game
- Displaying final rankings
- Importing a new question bank

Test edge cases:

- One team
- One question
- An empty question bank
- All questions skipped
- All questions correct
- All questions incorrect
- More teams than available questions
- A team with no registered members
- A team with a long Vietnamese name
- A very long question
- A question with only two answers
- A question with more than four answers
- All teams receiving zero points
- Tied first place
- Negative scoring
- Browser refresh
- Lost network connection
- WebGL failure
- Missing audio asset

Run browser-based end-to-end tests.

Use Playwright or an equivalent supported testing mechanism.

Verify:

- Mouse drag left
- Mouse drag right
- Touch swipe left
- Touch swipe right
- Keyboard controls
- Action buttons
- Fullscreen controls
- Countdown ending
- Team transitions
- Question editing
- Question import
- Projector screen
- Final winner ceremony

Test common viewport sizes.

Capture and inspect actual screenshots.

Check:

- Visual balance
- Typography
- Vietnamese accents
- Card readability
- Animation quality
- Unintended overlaps
- Clipped content
- Horizontal overflow
- Missing assets
- Layout stability
- Contrast
- Mobile usability
- Projector usability
- Browser console errors

Run:

- Type checking
- Linting
- Unit tests
- Integration tests
- Production build

Fix identified defects.

Do not falsely claim that tests were passed.

Report any environment limitations honestly.

============================================================ 42. INSTALLATION AND DOCUMENTATION
============================================================

The application will primarily be used on Windows.

Provide simple installation and launch scripts.

Required commands:

npm install
npm run dev
npm run build
npm run start
npm run test
npm run test:e2e

Provide scripts where appropriate:

CAI-DAT.bat
CHAY-GAME.bat
CHAY-DEMO.bat

Provide Vietnamese documentation:

README.md

HUONG-DAN-CAI-DAT.md

HUONG-DAN-CHOI.md

HUONG-DAN-HOST.md

HUONG-DAN-NHAP-CAU-HOI.md

CAU-TRUC-NGAN-HANG-CAU-HOI.md

KICH-BAN-MC.md

XU-LY-SU-CO.md

Include downloadable sample question templates:

questions-template.json
questions-template.csv
questions-template.xlsx

Provide an example game configuration.

Explain how to:

- Start the game
- Configure teams
- Disable absent teams
- Add questions
- Import a large question bank
- Change turn duration
- Change scoring
- Enable or disable combos
- Enable oral answering
- Connect a projector
- Enable fullscreen
- Change graphics quality
- Recover an interrupted game
- Export results
- Reset the game

============================================================ 43. IMPLEMENTATION WORKFLOW
============================================================

Follow this workflow.

STEP 1:
Inspect the repository and existing application.

STEP 2:
Create a concise project plan and implementation checklist.

STEP 3:
Define configuration schemas and data models.

STEP 4:
Implement the core game engine, state machine,
countdown, and scoring.

STEP 5:
Implement the swipe interaction and card stack.

STEP 6:
Implement the question bank and dynamic deck generation.

STEP 7:
Implement team management and flexible gameplay settings.

STEP 8:
Build the main gameplay interface.

STEP 9:
Create original mascot and category artwork.

STEP 10:
Implement 3D graphics, material effects, transitions,
and motion design.

STEP 11:
Implement audio and sound feedback.

STEP 12:
Implement the Host Dashboard and projector synchronization.

STEP 13:
Implement results, leaderboard, achievements,
and victory ceremony.

STEP 14:
Implement persistence, recovery, and offline operation.

STEP 15:
Implement demo and rehearsal mode.

STEP 16:
Run tests, inspect actual browser screenshots,
and fix issues.

STEP 17:
Perform an additional visual polish pass.

STEP 18:
Create production builds, installation scripts,
and documentation.

Do not stop after each step to request approval.

Continue autonomously.

Do not stop after writing an implementation plan.

Maintain the following files during development:

PROJECT_STATUS.md

IMPLEMENTATION_CHECKLIST.md

DESIGN.md

Update these files when major features are implemented.

If context becomes limited, preserve progress and continue
from the latest verified state.

Do not repeatedly rebuild completed features without
a technical reason.

============================================================ 44. ACCEPTANCE CRITERIA
============================================================

The application is considered complete only when:

[ ] A new game can be created.

[ ] Any supported number of teams can participate.

[ ] Unequal team sizes do not break gameplay.

[ ] Absent teams can be disabled.

[ ] One representative can play for an entire team.

[ ] The turn duration is configurable.

[ ] The same timer continues during swiping and answering.

[ ] Left swipe correctly rejects a card.

[ ] Right swipe correctly reveals a question.

[ ] Gesture cancellation works.

[ ] Keyboard controls work.

[ ] Touch controls work where supported.

[ ] Mouse controls work.

[ ] Every accepted answer is validated.

[ ] Duplicate submissions are prevented.

[ ] Answers after timeout are rejected.

[ ] Scores are calculated accurately.

[ ] The game automatically progresses between cards.

[ ] Team transitions work correctly.

[ ] The leaderboard animates correctly.

[ ] Question bank management is functional.

[ ] Questions can be added without editing source code.

[ ] External question banks can be imported.

[ ] Question categories are configurable.

[ ] All supported scoring rules are configurable.

[ ] Special cards can be disabled completely.

[ ] Combo rules can be disabled completely.

[ ] The game can function with only basic swipe mechanics.

[ ] The host can pause and resume gameplay.

[ ] Oral answer mode works.

[ ] The projector screen is readable.

[ ] Session data survives accidental refresh.

[ ] The application can run offline after installation.

[ ] Sound effects are functional.

[ ] Category artwork is visually polished.

[ ] The mascot is original and visually coherent.

[ ] The final winner ceremony works.

[ ] The game supports tied winners.

[ ] There are no non-functional buttons.

[ ] There are no obvious placeholder screens.

[ ] Required tests have been executed.

[ ] The production build succeeds.

[ ] Vietnamese documentation is complete.

============================================================ 45. FINAL QUALITY STANDARD
============================================================

The website should create an immediate reaction from students:

"Ủa, nhóm này tự làm game này luôn hả?"

The visual experience must be impressive enough to display
in front of an entire university classroom.

The gameplay must remain simple enough for a representative
to begin playing immediately.

The application should feel like a real entertainment product
with academic content integrated into the experience.

Do not sacrifice usability for visual effects.

Do not sacrifice visual quality by delivering generic interfaces.

Do not hardcode gameplay values.

Do not create unnecessary player registration requirements.

Do not make students depend on individual smartphones.

Do not generate the full academic question bank yet.

Prioritize:

1. Reliable gameplay.
2. Smooth swipe interaction.
3. Accurate shared countdown.
4. Beautiful visual presentation.
5. Flexible game configuration.
6. Easy question bank expansion.
7. Classroom interaction.
8. Reliable offline operation.

When implementation is complete, report:

- What was implemented
- How to run the game
- How to configure teams
- How to edit the question bank
- How to connect the projector
- How to run the offline version
- What tests were completed
- Known limitations
- Any remaining unfinished work

Deliver a complete working project.

Start implementation now.
