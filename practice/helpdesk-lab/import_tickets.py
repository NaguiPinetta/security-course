"""Read a ticket export from another helpdesk: python import_tickets.py <file>

python import_tickets.py --sample <file>   writes a sample export first
The file comes from someone else, so it is untrusted input.
"""
import pickle
import sys

SAMPLE = [{"title": "Sample: badge reader offline", "status": "open"}, {"title": "Sample: new monitor", "status": "closed"}]


def load(path: str) -> list:
    # PLANTED (Lesson 8.2): unpickling a file runs whatever code the file asks for
    with open(path, "rb") as f:
        return pickle.load(f)


def save(tickets: list, path: str) -> None:
    with open(path, "wb") as f:
        pickle.dump(tickets, f)


if __name__ == "__main__":
    args = sys.argv[1:]
    if len(args) == 2 and args[0] == "--sample":
        save(SAMPLE, args[1])
        print(f"wrote {args[1]}")
    elif len(args) == 1:
        for t in load(args[0]):
            print(f"{t['status']:<7} {t['title']}")
    else:
        sys.exit("usage: python import_tickets.py [--sample] <file>")
