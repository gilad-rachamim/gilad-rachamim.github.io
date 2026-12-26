# -*- coding: utf-8 -*-
"""גל 96: ייצור ואימות חידות שחמט (מט במסע אחד ומט בשני מסעים).
מחולל מהלכים עצמאי בלי הצרחה, בלי הכתרה ובלי הכאה דרך הילוכו, ולכן העמדות נבחרות כך שאף אחד מהם לא אפשרי.
בדיקה: perft מעמדת הפתיחה (עומק 4 = 197281). אימות שני ובלתי תלוי: tools/gal96_verify.js עם המנוע של /kelim/chashiva/shachmat/.
הרצה: python -I -X utf8 tools/gal96_chess.py   (כותב את tools/gal96_puzzles.json)"""
import json, os, random

FILES = 'abcdefgh'
KN = [(-2, -1), (-2, 1), (-1, -2), (-1, 2), (1, -2), (1, 2), (2, -1), (2, 1)]
KG = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]
DIAG = [(-1, -1), (-1, 1), (1, -1), (1, 1)]
ORTH = [(-1, 0), (1, 0), (0, -1), (0, 1)]
# לוח: 64 תווים, אינדקס 0 = a8. אות גדולה = לבן.


def ray_table(dirs):
    out = []
    for s in range(64):
        rows = []
        for dr, dc in dirs:
            r, c, line = s // 8 + dr, s % 8 + dc, []
            while 0 <= r < 8 and 0 <= c < 8:
                line.append(r * 8 + c)
                r, c = r + dr, c + dc
            if line:
                rows.append(line)
        out.append(rows)
    return out


RD, RO = ray_table(DIAG), ray_table(ORTH)
NT = [[(s // 8 + a) * 8 + s % 8 + b for a, b in KN if 0 <= s // 8 + a < 8 and 0 <= s % 8 + b < 8] for s in range(64)]
KT = [[(s // 8 + a) * 8 + s % 8 + b for a, b in KG if 0 <= s // 8 + a < 8 and 0 <= s % 8 + b < 8] for s in range(64)]


def pawn_hits(s, white):
    """משבצות שמהן רגלי בצבע הנתון תוקף את s."""
    r, c = s // 8 + (1 if white else -1), s % 8
    return [r * 8 + x for x in (c - 1, c + 1) if 0 <= r < 8 and 0 <= x < 8]


def attacked(b, s, byw):
    P, N, K, B, R, Q = 'PNKBRQ' if byw else 'pnkbrq'
    for j in pawn_hits(s, byw):
        if b[j] == P:
            return True
    for j in NT[s]:
        if b[j] == N:
            return True
    for j in KT[s]:
        if b[j] == K:
            return True
    for rays, kinds in ((RD[s], (B, Q)), (RO[s], (R, Q))):
        for line in rays:
            for j in line:
                if b[j]:
                    if b[j] in kinds:
                        return True
                    break
    return False


def pseudo(b, w):
    for s in range(64):
        p = b[s]
        if not p or p.isupper() != w:
            continue
        t = p.upper()
        if t == 'P':
            d = -8 if w else 8
            n = s + d
            if 0 <= n < 64 and not b[n]:
                yield s, n
                if s // 8 == (6 if w else 1) and not b[n + d]:
                    yield s, n + d
            r, c = s // 8 + (-1 if w else 1), s % 8
            for x in (c - 1, c + 1):
                if 0 <= r < 8 and 0 <= x < 8 and b[r * 8 + x] and b[r * 8 + x].isupper() != w:
                    yield s, r * 8 + x
        elif t in 'NK':
            for j in (NT if t == 'N' else KT)[s]:
                if not b[j] or b[j].isupper() != w:
                    yield s, j
        else:
            rays = (RD[s] if t in 'BQ' else []) + (RO[s] if t in 'RQ' else [])
            for line in rays:
                for j in line:
                    if not b[j]:
                        yield s, j
                        continue
                    if b[j].isupper() != w:
                        yield s, j
                    break


def play(b, m):
    n = list(b)
    n[m[1]], n[m[0]] = n[m[0]], ''
    return n


def legal(b, w):
    out = []
    for m in pseudo(b, w):
        n = play(b, m)
        if not attacked(n, n.index('K' if w else 'k'), not w):
            out.append((m, n))
    return out


def in_check(b, w):
    return attacked(b, b.index('K' if w else 'k'), not w)


def has_move(b, w):
    for m in pseudo(b, w):
        n = play(b, m)
        if not attacked(n, n.index('K' if w else 'k'), not w):
            return True
    return False


def is_mate(b, w):
    return in_check(b, w) and not has_move(b, w)


def mates(b):
    return [m for m, n in legal(b, True) if is_mate(n, False)]


def perft(b, w, d):
    if d == 0:
        return 1
    return sum(perft(n, not w, d - 1) for _, n in legal(b, w))


def name(s):
    return FILES[s % 8] + str(8 - s // 8)


def mv(m):
    return name(m[0]) + name(m[1])


def fen(b, w=True):
    rows = []
    for r in range(8):
        out, e = '', 0
        for c in range(8):
            p = b[r * 8 + c]
            if not p:
                e += 1
            else:
                out += (str(e) if e else '') + p
                e = 0
        rows.append(out + (str(e) if e else ''))
    return '/'.join(rows) + (' w' if w else ' b') + ' - - 0 1'


def key2(b, limit=2):
    """כל מסעי הפתיחה שמכריחים מט בשני מסעים (עוצר אחרי limit)."""
    keys = []
    for m, n in legal(b, True):
        replies = legal(n, False)
        if not replies:
            continue
        if all(mates(n2) for _, n2 in replies):
            keys.append((m, n, replies))
            if len(keys) >= limit:
                break
    return keys


def random_board(rng):
    white = rng.choice(['QB', 'QN', 'RR', 'RB', 'RN', 'BN', 'QP', 'RBN', 'QNP', 'RBP', 'BBN', 'RNP', 'QR'])
    black = rng.choice(['p', 'pp', 'ppp', 'n', 'b', 'r', 'rp', 'bp', 'np', 'ppn', 'ppb', 'rpp'])
    b = [''] * 64
    squares = rng.sample(range(64), 2 + len(white) + len(black))
    for p, s in zip(['K', 'k'] + list(white) + [x.lower() for x in black], squares):
        # רגלים: רק בשורות שמהן אין צעד כפול, הכתרה או הכאה דרך הילוכו
        if p == 'P' and not 2 <= s // 8 <= 4:
            return None
        if p == 'p' and not 3 <= s // 8 <= 5:
            return None
        b[s] = p
    if attacked(b, b.index('k'), True) or attacked(b, b.index('K'), False):
        return None
    return b


def find_one(rng):
    while True:
        b = random_board(rng)
        if not b:
            continue
        # מט במסע: המלך השחור קרוב לשולי הלוח ויש כמה שחים שאינם מט
        L = legal(b, True)
        m = [x for x, n in L if is_mate(n, False)]
        if len(m) == 1 and sum(in_check(n, False) for _, n in L) >= 4:
            return b, m[0], L


def find_two(rng):
    while True:
        b = random_board(rng)
        if not b:
            continue
        k = b.index('k')
        if len(legal(b, False)) > 6 or (k // 8 not in (0, 7) and k % 8 not in (0, 7) and rng.random() < .5):
            continue
        if mates(b):
            continue
        keys = key2(b)
        if len(keys) != 1:
            continue
        m, n, replies = keys[0]
        if in_check(n, False) or b[m[1]] or len(replies) < 2:
            continue
        variety = {tuple(sorted(mates(n2))) for _, n2 in replies}
        if len(variety) < 2:
            continue
        return b, m, n, replies


def build():
    start = ['' if c == '.' else c for c in 'rnbqkbnrpppppppp' + '.' * 32 + 'PPPPPPPPRNBQKBNR']
    assert [perft(start, True, d) for d in (1, 2, 3, 4)] == [20, 400, 8902, 197281]
    rng = random.Random(9601)
    seen, out = set(), []
    while len(out) < 12:
        b, m, L = find_one(rng)
        f = fen(b)
        if f in seen:
            continue
        seen.add(f)
        out.append({'n': 1, 'fen': f, 'key': mv(m), 'moves': [mv(x) for x, _ in L]})
    got = 0
    while got < 12:
        b, m, n, replies = find_two(rng)
        f = fen(b)
        if f in seen:
            continue
        seen.add(f)
        got += 1
        # לכל מסע שגוי: תשובה אחת של השחור שמונעת מט במסע הבא (או פט)
        refute = {}
        for x, nx in legal(b, True):
            if x == m:
                continue
            reps = legal(nx, False)
            if not reps:
                refute[mv(x)] = 'mate' if in_check(nx, False) else 'stale'
                continue
            refute[mv(x)] = next(mv(y) for y, n2 in reps if not mates(n2))
        lines = [{'r': mv(y), 'moves': [mv(x) for x, _ in legal(n2, True)], 'mates': [mv(x) for x in mates(n2)]}
                 for y, n2 in replies]
        out.append({'n': 2, 'fen': f, 'key': mv(m), 'refute': refute, 'lines': lines})
        print(got, f, mv(m), flush=True)
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gal96_puzzles.json')
    with open(path, 'w', encoding='utf-8', newline='\n') as fh:
        json.dump(out, fh, separators=(',', ':'))
    print('wrote', len(out))


if __name__ == '__main__':
    build()
