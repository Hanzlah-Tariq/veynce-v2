from app.evidence.locate import locate
from app.models.agreement import Box, Page


def page(number: int, *lines: list[str]) -> Page:
    """Each line is a list of pieces, 0.1 wide and 0.05 high, 0.1 apart."""
    text, boxes = "", list[Box]()
    for row, pieces in enumerate(lines):
        for column, piece in enumerate(pieces):
            boxes.append(
                Box(
                    page=number,
                    x=column / 10,
                    y=row / 10,
                    width=0.1,
                    height=0.05,
                    start=len(text),
                    end=len(text) + len(piece),
                )
            )
            text += piece
        text += "\n"
    return Page(number=number, width=595, height=842, rotation=0, text=text, boxes=boxes)


def test_one_box_for_each_line():
    pages = [page(1, ["3. Rent"], ["3.1 The rent ", "is £900"], ["a month."], ["3.2 Bills"])]
    first, second = locate("3.1 The rent is £900 a month.", pages)

    assert (first.y, first.x, first.width) == (0.1, 0, 0.2)
    assert pages[0].text[first.start : first.end] == "3.1 The rent is £900"
    assert (second.y, second.width) == (0.2, 0.1)


def test_a_clause_can_run_over_two_pages():
    pages = [page(1, ["1.1 Keep"], ["2.1 The tenant"]), page(2, ["pays."], ["2.2 Pets"])]
    boxes = locate("2.1 The tenant pays.", pages)

    assert [(box.page, box.y) for box in boxes] == [(1, 0.1), (2, 0)]


def test_nothing_is_marked_unless_the_words_are_there_once():
    pages = [page(1, ["No pets."], ["No smoking."], ["No smoking."])]

    assert locate("No pets", pages)
    assert locate("No cats.", pages) == []
    assert locate("No smoking.", pages) == []
    assert locate("  ", pages) == []
