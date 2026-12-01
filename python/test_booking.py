"""Acceptance tests for can_book (AC1-AC5), standard library only.

Run against the final version:   python -m unittest -v test_booking
Run against the saved AI v1:     BOOKING_MODULE=booking_v1 python -m unittest -v test_booking
(PowerShell: $env:BOOKING_MODULE="booking_v1"; python -m unittest -v test_booking)
"""

import copy
import importlib
import os
import unittest

can_book = importlib.import_module(os.environ.get("BOOKING_MODULE", "booking")).can_book

# Task 4 base data (fictional)
NOW = 540
EXISTING = [(600, 660)]


class Task4AcceptanceCases(unittest.TestCase):
    """The exact cases listed in Task 4 of the assignment."""

    def test_touching_end_of_existing_is_available(self):  # AC4
        self.assertTrue(can_book(660, 720, NOW, False, EXISTING))

    def test_overlap_is_unavailable(self):  # AC4
        self.assertFalse(can_book(630, 690, NOW, False, EXISTING))

    def test_blocked_room_is_unavailable(self):  # AC3
        self.assertFalse(can_book(660, 720, NOW, True, EXISTING))

    def test_exactly_120_minutes_is_available(self):  # AC2
        self.assertTrue(can_book(720, 840, NOW, False, EXISTING))

    def test_121_minutes_is_unavailable(self):  # AC2
        self.assertFalse(can_book(720, 841, NOW, False, EXISTING))

    def test_starts_now_is_unavailable(self):  # AC1
        self.assertFalse(can_book(540, 570, NOW, False, EXISTING))


class AdditionalBoundaryCases(unittest.TestCase):
    """Reversed times, day bounds, multiple bookings, types, unchanged inputs."""

    def test_reversed_times_are_rejected(self):  # AC1
        self.assertFalse(can_book(720, 660, NOW, False, EXISTING))

    def test_zero_length_interval_is_rejected(self):  # AC1
        self.assertFalse(can_book(700, 700, NOW, False, EXISTING))

    def test_start_one_minute_after_now_is_available(self):  # AC1
        self.assertTrue(can_book(541, 571, NOW, False, EXISTING))

    def test_start_before_now_is_rejected(self):  # AC1
        self.assertFalse(can_book(500, 530, NOW, False, EXISTING))

    def test_end_of_day_1440_is_allowed(self):  # AC1 upper bound
        self.assertTrue(can_book(1380, 1440, NOW, False, EXISTING))

    def test_end_after_1440_is_rejected(self):  # AC1 upper bound
        self.assertFalse(can_book(1380, 1441, NOW, False, EXISTING))

    def test_negative_start_is_rejected(self):  # AC1 lower bound
        self.assertFalse(can_book(-1, 30, 0, False, []))

    def test_start_zero_cannot_be_after_now(self):  # AC1, now >= 0 always
        self.assertFalse(can_book(0, 30, 0, False, []))

    def test_touching_start_of_existing_is_available(self):  # AC4
        self.assertTrue(can_book(570, 600, NOW, False, EXISTING))

    def test_request_containing_existing_is_rejected(self):  # AC4
        self.assertFalse(can_book(590, 670, NOW, False, EXISTING))

    def test_request_inside_existing_is_rejected(self):  # AC4
        self.assertFalse(can_book(610, 650, NOW, False, EXISTING))

    def test_gap_between_multiple_bookings_is_available(self):  # AC4
        bookings = [(600, 660), (720, 780), (900, 960)]
        self.assertTrue(can_book(660, 720, NOW, False, bookings))

    def test_overlap_with_later_of_multiple_bookings(self):  # AC4
        bookings = [(600, 660), (720, 780), (900, 960)]
        self.assertFalse(can_book(850, 910, NOW, False, bookings))

    def test_unsorted_bookings_still_detect_overlap(self):  # AC4
        bookings = [(900, 960), (600, 660), (720, 780)]
        self.assertFalse(can_book(750, 800, NOW, False, bookings))

    def test_non_integer_times_are_rejected(self):  # AC1 "integer minutes"
        self.assertFalse(can_book(660.0, 720, NOW, False, EXISTING))
        self.assertFalse(can_book("660", "720", NOW, False, EXISTING))
        self.assertFalse(can_book(True, 720, NOW, False, EXISTING))

    def test_truthy_blocked_flag_rejects_request(self):  # AC3 "every request"
        # blocked may arrive as 1 (e.g. from a form/JSON flag); the room is still blocked
        self.assertFalse(can_book(660, 720, NOW, 1, EXISTING))

    def test_inputs_are_not_mutated(self):  # AC5
        bookings = [(900, 960), (600, 660)]
        snapshot = copy.deepcopy(bookings)
        can_book(660, 720, NOW, False, bookings)
        can_book(630, 690, NOW, False, bookings)
        self.assertEqual(bookings, snapshot)

    def test_returns_real_bool(self):  # AC5 unambiguous result
        self.assertIs(can_book(660, 720, NOW, False, EXISTING), True)
        self.assertIs(can_book(630, 690, NOW, False, EXISTING), False)


if __name__ == "__main__":
    unittest.main(verbosity=2)
