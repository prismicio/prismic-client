import { filter } from "../src"
import { it } from "./it"

it("supports any", async ({ expect }) => {
	expect(filter.any("document.type", ["product", "blog-post"])).toBe(
		'[any(document.type, ["product", "blog-post"])]',
	)
	expect(filter.any("my.product.out_of_stock", [true, false])).toBe(
		"[any(my.product.out_of_stock, [true, false])]",
	)
	expect(
		filter.any("my.product.restock_date", [new Date(1600000000000), new Date(1700000000000)]),
	).toBe("[any(my.product.restock_date, [1600000000000, 1700000000000])]")
	expect(filter.any("my.product.description", ['"quote"'])).toBe(
		'[any(my.product.description, ["\\"quote\\""])]',
	)
})

it("supports at", async ({ expect }) => {
	expect(filter.at("document.type", "product")).toBe('[at(document.type, "product")]')
	expect(filter.at("document.tags", ["Macaron", "Cupcake"])).toBe(
		'[at(document.tags, ["Macaron", "Cupcake"])]',
	)
	expect(filter.at("my.product.price", 50)).toBe("[at(my.product.price, 50)]")
	expect(filter.at("my.product.out_of_stock", true)).toBe("[at(my.product.out_of_stock, true)]")
	expect(filter.at("my.product.restock_date", new Date(1600000000000))).toBe(
		"[at(my.product.restock_date, 1600000000000)]",
	)
	expect(filter.at("my.product.description", '"quote"')).toBe(
		'[at(my.product.description, "\\"quote\\"")]',
	)
})

it("supports dateAfter", async ({ expect }) => {
	expect(filter.dateAfter("document.first_publication_date", "2017-05-18T17:00:00-0500")).toBe(
		'[date.after(document.first_publication_date, "2017-05-18T17:00:00-0500")]',
	)
	expect(filter.dateAfter("document.last_publication_date", 1495080000000)).toBe(
		"[date.after(document.last_publication_date, 1495080000000)]",
	)
	expect(filter.dateAfter("my.article.release-date", "2017-01-22")).toBe(
		'[date.after(my.article.release-date, "2017-01-22")]',
	)
	expect(filter.dateAfter("my.article.release-date", Date.parse("2017-01-22"))).toBe(
		"[date.after(my.article.release-date, 1485043200000)]",
	)
})

it("supports dateBefore", async ({ expect }) => {
	expect(filter.dateBefore("document.first_publication_date", "2016-09-19T14:00:00-0400")).toBe(
		'[date.before(document.first_publication_date, "2016-09-19T14:00:00-0400")]',
	)
	expect(filter.dateBefore("document.last_publication_date", 1476504000000)).toBe(
		"[date.before(document.last_publication_date, 1476504000000)]",
	)
	expect(filter.dateBefore("my.post.date", "2017-02-24")).toBe(
		'[date.before(my.post.date, "2017-02-24")]',
	)
	expect(filter.dateBefore("my.post.date", Date.parse("2017-02-24"))).toBe(
		"[date.before(my.post.date, 1487894400000)]",
	)
})

it("supports dateBetween", async ({ expect }) => {
	expect(filter.dateBetween("document.first_publication_date", "2017-01-16", "2017-01-20")).toBe(
		'[date.between(document.first_publication_date, "2017-01-16", "2017-01-20")]',
	)
	expect(
		filter.dateBetween(
			"document.last_publication_date",
			"2016-09-15T05:30:00+0100",
			"2017-10-15T11:45:00+0100",
		),
	).toBe(
		'[date.between(document.last_publication_date, "2016-09-15T05:30:00+0100", "2017-10-15T11:45:00+0100")]',
	)
	expect(filter.dateBetween("my.query-fields.date", 1483074000000, 1483333200000)).toBe(
		"[date.between(my.query-fields.date, 1483074000000, 1483333200000)]",
	)
	expect(
		filter.dateBetween("my.query-fields.date", new Date(1583074000000), new Date(1583333200000)),
	).toBe("[date.between(my.query-fields.date, 1583074000000, 1583333200000)]")
})

it("supports dateDayOfMonth", async ({ expect }) => {
	expect(filter.dateDayOfMonth("document.first_publication_date", 22)).toBe(
		"[date.day-of-month(document.first_publication_date, 22)]",
	)
})

it("supports dateDayOfMonthAfter", async ({ expect }) => {
	expect(filter.dateDayOfMonthAfter("document.first_publication_date", 22)).toBe(
		"[date.day-of-month-after(document.first_publication_date, 22)]",
	)
})

it("supports dateDayOfMonthBefore", async ({ expect }) => {
	expect(filter.dateDayOfMonthBefore("document.first_publication_date", 20)).toBe(
		"[date.day-of-month-before(document.first_publication_date, 20)]",
	)
})

it("supports dateDayOfWeek", async ({ expect }) => {
	expect(filter.dateDayOfWeek("document.first_publication_date", "monday")).toBe(
		'[date.day-of-week(document.first_publication_date, "monday")]',
	)
	expect(filter.dateDayOfWeek("document.last_publication_date", "sun")).toBe(
		'[date.day-of-week(document.last_publication_date, "sun")]',
	)
	expect(filter.dateDayOfWeek("my.concert.show-date", 5)).toBe(
		"[date.day-of-week(my.concert.show-date, 5)]",
	)
})

it("supports dateDayOfWeekAfter", async ({ expect }) => {
	expect(filter.dateDayOfWeekAfter("document.first_publication_date", "fri")).toBe(
		'[date.day-of-week-after(document.first_publication_date, "fri")]',
	)
	expect(filter.dateDayOfWeekAfter("my.blog-post.date", 2)).toBe(
		"[date.day-of-week-after(my.blog-post.date, 2)]",
	)
})

it("supports dateDayOfWeekBefore", async ({ expect }) => {
	expect(filter.dateDayOfWeekBefore("document.first_publication_date", "Wed")).toBe(
		'[date.day-of-week-before(document.first_publication_date, "Wed")]',
	)
	expect(filter.dateDayOfWeekBefore("my.page.release-date", 6)).toBe(
		"[date.day-of-week-before(my.page.release-date, 6)]",
	)
})

it("supports dateMonth", async ({ expect }) => {
	expect(filter.dateMonth("document.first_publication_date", "august")).toBe(
		'[date.month(document.first_publication_date, "august")]',
	)
	expect(filter.dateMonth("my.blog-post.date", 1)).toBe("[date.month(my.blog-post.date, 1)]")
})

it("supports dateMonthAfter", async ({ expect }) => {
	expect(filter.dateMonthAfter("document.first_publication_date", "February")).toBe(
		'[date.month-after(document.first_publication_date, "February")]',
	)
	expect(filter.dateMonthAfter("document.last_publication_date", 6)).toBe(
		"[date.month-after(document.last_publication_date, 6)]",
	)
})

it("supports dateMonthBefore", async ({ expect }) => {
	expect(filter.dateMonthBefore("document.first_publication_date", 8)).toBe(
		"[date.month-before(document.first_publication_date, 8)]",
	)
	expect(filter.dateMonthBefore("document.last_publication_date", "june")).toBe(
		'[date.month-before(document.last_publication_date, "june")]',
	)
})

it("supports dateYear", async ({ expect }) => {
	expect(filter.dateYear("document.first_publication_date", 2016)).toBe(
		"[date.year(document.first_publication_date, 2016)]",
	)
})

it("supports dateHour", async ({ expect }) => {
	expect(filter.dateHour("document.first_publication_date", 12)).toBe(
		"[date.hour(document.first_publication_date, 12)]",
	)
})

it("supports dateHourAfter", async ({ expect }) => {
	expect(filter.dateHourAfter("document.first_publication_date", 21)).toBe(
		"[date.hour-after(document.first_publication_date, 21)]",
	)
})

it("supports dateHourBefore", async ({ expect }) => {
	expect(filter.dateHourBefore("document.first_publication_date", 10)).toBe(
		"[date.hour-before(document.first_publication_date, 10)]",
	)
})

it("supports fulltext", async ({ expect }) => {
	expect(filter.fulltext("document", "banana")).toBe('[fulltext(document, "banana")]')
	expect(filter.fulltext("document", "banana apple")).toBe('[fulltext(document, "banana apple")]')
	expect(filter.fulltext("my.product.title", "phone")).toBe('[fulltext(my.product.title, "phone")]')
	expect(filter.fulltext("my.product.description", '"quote"')).toBe(
		'[fulltext(my.product.description, "\\"quote\\"")]',
	)
})

it("supports geopointNear", async ({ expect }) => {
	expect(filter.geopointNear("my.restaurant.location", 9.656896299, -9.77508544, 10)).toBe(
		"[geopoint.near(my.restaurant.location, 9.656896299, -9.77508544, 10)]",
	)
})

it("supports has", async ({ expect }) => {
	expect(filter.has("my.product.price")).toBe("[has(my.product.price)]")
})

it("supports in", async ({ expect }) => {
	expect(filter.in("document.id", ["V9rIvCQAAB0ACq6y", "V9ZtvCcAALuRUzmO"])).toBe(
		'[in(document.id, ["V9rIvCQAAB0ACq6y", "V9ZtvCcAALuRUzmO"])]',
	)
	expect(filter.in("my.page.uid", ["myuid1", "myuid2"])).toBe(
		'[in(my.page.uid, ["myuid1", "myuid2"])]',
	)
})

it("supports missing", async ({ expect }) => {
	expect(filter.missing("my.product.price")).toBe("[missing(my.product.price)]")
})

it("supports not", async ({ expect }) => {
	expect(filter.not("document.type", "product")).toBe('[not(document.type, "product")]')
	expect(filter.not("document.tags", ["Macaron", "Cupcake"])).toBe(
		'[not(document.tags, ["Macaron", "Cupcake"])]',
	)
	expect(filter.not("my.product.price", 50)).toBe("[not(my.product.price, 50)]")
	expect(filter.not("my.product.out_of_stock", true)).toBe("[not(my.product.out_of_stock, true)]")
	expect(filter.not("my.product.restock_date", new Date(1600000000000))).toBe(
		"[not(my.product.restock_date, 1600000000000)]",
	)
	expect(filter.not("my.product.description", '"quote"')).toBe(
		'[not(my.product.description, "\\"quote\\"")]',
	)
})

it("supports numberGreaterThan", async ({ expect }) => {
	expect(filter.numberGreaterThan("my.rental.numberOfBedrooms", 2)).toBe(
		"[number.gt(my.rental.numberOfBedrooms, 2)]",
	)
	expect(filter.numberGreaterThan("my.product.price", 9.99)).toBe(
		"[number.gt(my.product.price, 9.99)]",
	)
})

it("supports numberInRange", async ({ expect }) => {
	expect(filter.numberInRange("my.album.track-count", 7, 10)).toBe(
		"[number.inRange(my.album.track-count, 7, 10)]",
	)
	expect(filter.numberInRange("my.product.price", 9.99, 49.99)).toBe(
		"[number.inRange(my.product.price, 9.99, 49.99)]",
	)
})

it("supports numberLessThan", async ({ expect }) => {
	expect(filter.numberLessThan("my.instructions.numberOfSteps", 10)).toBe(
		"[number.lt(my.instructions.numberOfSteps, 10)]",
	)
	expect(filter.numberLessThan("my.product.price", 49.99)).toBe(
		"[number.lt(my.product.price, 49.99)]",
	)
})

it("supports similar", async ({ expect }) => {
	expect(filter.similar("VkRmhykAAFA6PoBj", 10)).toBe('[similar("VkRmhykAAFA6PoBj", 10)]')
})
