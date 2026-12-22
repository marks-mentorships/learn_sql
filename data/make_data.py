"""Generate the five homestay CSV files. The output is committed; learners never run this.

Usage: python data/make_data.py [output_folder]

Only random.Random(SEED).random() is used: its sequence is the same in every
Python version, which the other random methods do not promise.
"""

import csv
import random
import sys
from datetime import date, datetime, timedelta
from decimal import ROUND_HALF_UP, Decimal
from pathlib import Path

SEED = 44
CENT = Decimal("0.01")

CITIES = [
    ("Hanoi", "North"), ("Ho Chi Minh City", "South"), ("Da Nang", "Central"),
    ("Hoi An", "Central"), ("Hue", "Central"), ("Da Lat", "Central"),
    ("Hai Phong", "North"), ("Sa Pa", "North"),
]

# title, city_id, host_id, price_per_night, max_guests, is_active
LISTINGS = [
    ("Old Quarter Loft", 1, 31, "42.00", 2, True),
    ("Lakeside Room", 1, 32, "35.00", 2, True),
    ("West Lake Family House", 1, 31, "88.00", 6, True),
    ("Train Street Studio", 1, 33, "29.50", 2, False),
    ("District 1 Studio", 2, 34, "48.00", 2, True),
    ("Riverside Apartment", 2, 34, "75.00", 4, True),
    ("Rooftop Flat", 2, 35, "75.00", 4, True),
    ("Backpacker Room", 2, 35, "18.00", 1, True),
    ("Beach Bungalow", 3, 36, "60.00", 3, True),
    ("Dragon Bridge Flat", 3, 36, "52.00", 4, True),
    ("Surf Shack", 3, 37, "26.00", 2, True),
    ("My Khe Villa", 3, 37, "145.00", 8, True),
    ("Lantern House", 4, 38, "55.00", 4, True),
    ("Rice Field Homestay", 4, 38, "38.00", 3, True),
    ("Tailor Street Room", 4, 39, "38.00", 2, True),
    ("Quiet lake Cabin", 6, 40, "47.00", 2, True),
    ("Pine Hill Cottage", 6, 40, "64.00", 5, True),
    ("Flower Garden Room", 6, 32, "31.00", 2, True),
    ("Citadel Guesthouse", 5, 39, "33.00", 3, True),
    ("Perfume River House", 5, 33, "58.00", 5, True),
    ("Garden Villa Hue", 5, 33, "95.00", 6, False),
    ("Tiny Lakehouse", 1, 32, "24.00", 1, True),
    ("Han River Penthouse", 3, 37, "210.00", 6, True),
    ("An Bang Tent", 4, 39, "12.00", 2, False),
]
NEVER_BOOKED = {21, 23, 24}

USERS = [
    "Alice Tran", "Ben Carter", "Chi Nguyen", "Daniel Kim", "Emma Wilson", "Farid Hassan",
    "Grace Lee", "Hai Pham", "Isabel Cruz", "Jack Brown", "Khanh Vo", "Lena Fischer",
    "Minh Do", "Nadia Ali", "Oscar Lind", "Phuong Bui", "Quinn Moore", "Rosa Diaz",
    "Sofia Rossi", "Thao Le", "Uma Patel", "Victor Hugo Silva", "Wei Chen", "Xuan Dang",
    "Yuki Sato", "Zoe Martin", "Aaron Clark", "Bella Ngo", "Carlos Ruiz", "Dina Popova",
    "Lan Hoang", "Son Vu", "Mai Truong", "Duc Ho", "Nga Phan", "Quang Ly",
    "Tam Cao", "Vy Dinh", "Khoa Mai", "Yen Luu",
]
HOME = ["Hanoi", "Singapore", None, "Seoul", "London", "Hanoi", "Ho Chi Minh City", None,
        "Sydney", "Da Nang"]
NEVER_BOOKING_GUESTS = {26, 28, 30}

# id: (user_id, listing_id, day). The rows the analytics-stack comic draws.
FIXED = {
    41: (12, 5, date(2020, 1, 3)), 42: (9, 2, date(2020, 1, 3)),
    43: (12, 8, date(2020, 1, 4)), 44: (5, 2, date(2020, 1, 4)),
}
BOOKINGS = 240
LAST_DAY = date(2020, 5, 31)
AS_OF = date(2020, 6, 1)


def main(out: Path) -> None:
    rng = random.Random(SEED)

    def pick(items):
        return items[int(rng.random() * len(items))]

    def write(name, header, rows):
        with open(out / f"{name}.csv", "w", newline="", encoding="utf-8") as f:
            writer = csv.writer(f, lineterminator="\n")
            writer.writerow(header)
            writer.writerows(rows)

    write("cities", ["id", "name", "region"], [(i, *c) for i, c in enumerate(CITIES, 1)])

    users = []
    for i, name in enumerate(USERS, 1):
        email = None if i % 7 == 3 else name.lower().replace(" ", ".") + "@example.com"
        phone = None if rng.random() < 0.4 else f"+84-90-{1000 + i * 37}"
        if i in (3, 24):
            phone = None  # no email and no phone
        referred_by = None if i < 4 or rng.random() < 0.55 else 1 + int(rng.random() * min(i - 1, 12))
        signed_up = date(2019, 10, 1) + timedelta(days=int(i * 1.4))
        users.append((i, name, email, phone, HOME[i % len(HOME)], signed_up, referred_by))
    write("users", ["id", "name", "email", "phone", "home_city", "signed_up_on", "referred_by"], users)

    write("listings",
          ["id", "host_id", "city_id", "title", "price_per_night", "max_guests", "is_active"],
          [(i, host, city, title, price, guests, str(active).lower())
           for i, (title, city, host, price, guests, active) in enumerate(LISTINGS, 1)])

    # Creation times: 40 before 3 January, the 4 comic rows, then the rest to 31 May.
    def moments(count, start, days):
        found = [datetime(start.year, start.month, start.day) + timedelta(
            days=int(rng.random() * days), minutes=480 + int(rng.random() * 900)) for _ in range(count)]
        return sorted(found)

    first = moments(40, date(2019, 12, 1), 33)
    fixed = [datetime(d.year, d.month, d.day, 9 + n * 2, 15) for n, (_, _, d) in enumerate(FIXED.values())]
    rest_days = (LAST_DAY - date(2020, 1, 5)).days + 1
    rest = moments(BOOKINGS - 44, date(2020, 1, 5), rest_days)
    rest[-1] = rest[-2]  # a double click: two bookings in the same second
    # One booking on 1 February, so a January filter that runs a day too long is caught.
    february = next(n for n, t in enumerate(rest) if t >= datetime(2020, 2, 1))
    rest[february] = datetime(2020, 2, 1, 10, 20)
    times = first + fixed + rest

    guests = [u for u in range(1, 31) if u not in NEVER_BOOKING_GUESTS]
    bookable = [n for n in range(1, len(LISTINGS) + 1) if n not in NEVER_BOOKED]
    bookings, payments = [], []
    for bid, created in enumerate(times, 1):
        user, listing = pick(guests), pick(bookable)
        if bid in FIXED:
            user, listing = FIXED[bid][:2]
        if bid == BOOKINGS:
            user, listing = bookings[-1][1:3]
        price, max_guests = Decimal(LISTINGS[listing - 1][3]), LISTINGS[listing - 1][4]
        check_in = created.date() + timedelta(days=1 + int(rng.random() * 30))
        nights = 1 + int(rng.random() * 6)
        check_out = check_in + timedelta(days=nights)
        party = 1 + int(rng.random() * max_guests)
        if rng.random() < 0.15:
            status = "cancelled"
        else:
            status = "completed" if check_out < AS_OF else "confirmed"
        rating = None
        if status == "completed" and rng.random() < 0.7:
            rating = 5 - int(rng.random() ** 2 * 5)
        bookings.append((bid, user, listing, created, check_in, check_out, party, status, rating))

        due = price * nights
        deposit = (due * Decimal("0.3")).quantize(CENT, ROUND_HALF_UP)
        method = pick(["card", "card", "bank_transfer", "e_wallet"])

        def pay(amount, state, after_hours):
            payments.append([bid, amount, method, state, created + timedelta(hours=after_hours)])

        roll = rng.random()
        if status == "cancelled":
            if roll < 0.5:
                pay(deposit, "refunded", 1)
        elif roll < 0.45:       # paid at once
            pay(due, "paid", 1)
        elif roll < 0.75:       # deposit, then the balance
            pay(deposit, "paid", 1)
            pay(due - deposit, "paid", 30)
        elif roll < 0.85:       # a failed try, then paid
            pay(due, "failed", 1)
            pay(due, "paid", 2)
        elif roll < 0.96:       # deposit only, balance still pending
            pay(deposit, "paid", 1)
            pay(due - deposit, "pending", 30)
        # the rest have no payment at all

    write("bookings",
          ["id", "user_id", "listing_id", "created_at", "check_in", "check_out", "guests", "status", "rating"],
          bookings)
    payments.sort(key=lambda p: (p[4], p[0]))
    write("payments", ["id", "booking_id", "amount", "method", "status", "created_at"],
          [(i, *p) for i, p in enumerate(payments, 1)])


if __name__ == "__main__":
    main(Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parent)
