| ID | Case | Expected | Observed (final, 23a7417) | Criteria | Result |
|----|------|----------|---------------------------|----------|--------|
| T01 | Zero length 12:00-12:00 (0 min) | Unavailable, rule order | Unavailable, order | AC-2.1, AC1 | PASS |
| T02 | Exactly 120 min 12:00-14:00 | Available | Available | AC-2.2, AC2 | PASS |
| T03 | 121 min 12:00-14:01 | Unavailable, too_long; names 121, the 120-minute limit, shorten by 1 minute, 14:00 | Unavailable, too_long: "Duration is 121 minutes, which is over the 120-minute limit. To fit the limit, shorten the booking by 1 minute (end at 14:00 or earlier)." | AC-1.1, AC-1.2, AC-2.3 | PASS |
| T04 | 125 min 12:00-14:05 | Unavailable, too_long; shorten by 5 minutes (plural) | Unavailable, too_long: "Duration is 125 minutes, which is over the 120-minute limit. To fit the limit, shorten the booking by 5 minutes (end at 14:00 or earlier)." | AC-2.3 | PASS |
| T05 | Overlap 10:30-11:30 | Unavailable, conflict | Unavailable, conflict | AC-1.4, AC3 (overlap) | PASS |
| T06 | Blocked room 11:00-12:00 | Unavailable, room_blocked | Unavailable, room_blocked | AC-1.4, AC4 (blocked) | PASS |
| T07 | Adjacent 11:00-12:00 (touches 10:00-11:00) | Available | Available | AC-1.4, AC3 | PASS |
| T08 | Starts now 09:00-10:00 | Unavailable, in_the_past | Unavailable, in_the_past | AC1 | PASS |
| T09 | Blocked + 121 min | Unavailable, room_blocked (blocked wins) | Unavailable, room_blocked | AC-2.4 | PASS |
| T10 | 121+ min that also overlaps 10:30-14:01 | Unavailable, too_long; advice scoped to the limit | Unavailable, too_long: "Duration is 211 minutes, which is over the 120-minute limit. To fit the limit, shorten the booking by 91 minutes (end at 12:30 or earlier)." | AC-2.4, TEST-2 | PASS |
| T11 | In the past + too long 08:20-11:40 | Unavailable, in_the_past | Unavailable, in_the_past | AC-2.4 | PASS |
| T12 | Near midnight 21:59-24:00 (121 min) | Unavailable, ... end at 23:59 or earlier | Unavailable, too_long: "Duration is 121 minutes, which is over the 120-minute limit. To fit the limit, shorten the booking by 1 minute (end at 23:59 or earlier)." | AC-2.3 | PASS |
| T13 | 22:00-24:00 (120 min, end = 1440) | Available | Available | AC2, AC1 | PASS |
| T14 | One-digit hour, now 00:00, 00:01-03:20 | Unavailable, ... end at 02:01 or earlier | Unavailable, too_long: "Duration is 199 minutes, which is over the 120-minute limit. To fit the limit, shorten the booking by 79 minutes (end at 02:01 or earlier)." | AC-2.3 | PASS |
| T15 | Frozen bookings on ok / conflict / too_long paths | No mutation, no exception | no exception; bookings unchanged | AC-1.4, AC5 | PASS |
