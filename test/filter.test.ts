import assert from "node:assert/strict"
import { test } from "node:test"

import { filter } from "@prismicio/client"

test("supports any", () => {
	assert.equal(
		filter.any("document.type", ["product", "blog-post"]),
		'[any(document.type, ["product", "blog-post"])]',
	)
	assert.equal(
		filter.any("my.product.out_of_stock", [true, false]),
		"[any(my.product.out_of_stock, [true, false])]",
	)
	assert.equal(
		filter.any("my.product.restock_date", [new Date(1600000000000), new Date(1700000000000)]),
		"[any(my.product.restock_date, [1600000000000, 1700000000000])]",
	)
	assert.equal(
		filter.any("my.product.description", ['"quote"']),
		'[any(my.product.description, ["\\"quote\\""])]',
	)
})

test("supports at", () => {
	assert.equal(filter.at("document.type", "product"), '[at(document.type, "product")]')
	assert.equal(
		filter.at("document.tags", ["Macaron", "Cupcake"]),
		'[at(document.tags, ["Macaron", "Cupcake"])]',
	)
	assert.equal(filter.at("my.product.price", 50), "[at(my.product.price, 50)]")
	assert.equal(filter.at("my.product.out_of_stock", true), "[at(my.product.out_of_stock, true)]")
	assert.equal(
		filter.at("my.product.restock_date", new Date(1600000000000)),
		"[at(my.product.restock_date, 1600000000000)]",
	)
	assert.equal(
		filter.at("my.product.description", '"quote"'),
		'[at(my.product.description, "\\"quote\\"")]',
	)
})

test("supports dateAfter", () => {
	assert.equal(
		filter.dateAfter("document.first_publication_date", "2017-05-18T17:00:00-0500"),
		'[date.after(document.first_publication_date, "2017-05-18T17:00:00-0500")]',
	)
	assert.equal(
		filter.dateAfter("document.last_publication_date", 1495080000000),
		"[date.after(document.last_publication_date, 1495080000000)]",
	)
	assert.equal(
		filter.dateAfter("my.article.release-date", "2017-01-22"),
		'[date.after(my.article.release-date, "2017-01-22")]',
	)
	assert.equal(
		filter.dateAfter("my.article.release-date", Date.parse("2017-01-22")),
		"[date.after(my.article.release-date, 1485043200000)]",
	)
})

test("supports dateBefore", () => {
	assert.equal(
		filter.dateBefore("document.first_publication_date", "2016-09-19T14:00:00-0400"),
		'[date.before(document.first_publication_date, "2016-09-19T14:00:00-0400")]',
	)
	assert.equal(
		filter.dateBefore("document.last_publication_date", 1476504000000),
		"[date.before(document.last_publication_date, 1476504000000)]",
	)
	assert.equal(
		filter.dateBefore("my.post.date", "2017-02-24"),
		'[date.before(my.post.date, "2017-02-24")]',
	)
	assert.equal(
		filter.dateBefore("my.post.date", Date.parse("2017-02-24")),
		"[date.before(my.post.date, 1487894400000)]",
	)
})

test("supports dateBetween", () => {
	assert.equal(
		filter.dateBetween("document.first_publication_date", "2017-01-16", "2017-01-20"),
		'[date.between(document.first_publication_date, "2017-01-16", "2017-01-20")]',
	)
	assert.equal(
		filter.dateBetween(
			"document.last_publication_date",
			"2016-09-15T05:30:00+0100",
			"2017-10-15T11:45:00+0100",
		),
		'[date.between(document.last_publication_date, "2016-09-15T05:30:00+0100", "2017-10-15T11:45:00+0100")]',
	)
	assert.equal(
		filter.dateBetween("my.query-fields.date", 1483074000000, 1483333200000),
		"[date.between(my.query-fields.date, 1483074000000, 1483333200000)]",
	)
	assert.equal(
		filter.dateBetween("my.query-fields.date", new Date(1583074000000), new Date(1583333200000)),
		"[date.between(my.query-fields.date, 1583074000000, 1583333200000)]",
	)
})

test("supports dateDayOfMonth", () => {
	assert.equal(
		filter.dateDayOfMonth("document.first_publication_date", 22),
		"[date.day-of-month(document.first_publication_date, 22)]",
	)
})

test("supports dateDayOfMonthAfter", () => {
	assert.equal(
		filter.dateDayOfMonthAfter("document.first_publication_date", 22),
		"[date.day-of-month-after(document.first_publication_date, 22)]",
	)
})

test("supports dateDayOfMonthBefore", () => {
	assert.equal(
		filter.dateDayOfMonthBefore("document.first_publication_date", 20),
		"[date.day-of-month-before(document.first_publication_date, 20)]",
	)
})

test("supports dateDayOfWeek", () => {
	assert.equal(
		filter.dateDayOfWeek("document.first_publication_date", "monday"),
		'[date.day-of-week(document.first_publication_date, "monday")]',
	)
	assert.equal(
		filter.dateDayOfWeek("document.last_publication_date", "sun"),
		'[date.day-of-week(document.last_publication_date, "sun")]',
	)
	assert.equal(
		filter.dateDayOfWeek("my.concert.show-date", 5),
		"[date.day-of-week(my.concert.show-date, 5)]",
	)
})

test("supports dateDayOfWeekAfter", () => {
	assert.equal(
		filter.dateDayOfWeekAfter("document.first_publication_date", "fri"),
		'[date.day-of-week-after(document.first_publication_date, "fri")]',
	)
	assert.equal(
		filter.dateDayOfWeekAfter("my.blog-post.date", 2),
		"[date.day-of-week-after(my.blog-post.date, 2)]",
	)
})

test("supports dateDayOfWeekBefore", () => {
	assert.equal(
		filter.dateDayOfWeekBefore("document.first_publication_date", "Wed"),
		'[date.day-of-week-before(document.first_publication_date, "Wed")]',
	)
	assert.equal(
		filter.dateDayOfWeekBefore("my.page.release-date", 6),
		"[date.day-of-week-before(my.page.release-date, 6)]",
	)
})

test("supports dateMonth", () => {
	assert.equal(
		filter.dateMonth("document.first_publication_date", "august"),
		'[date.month(document.first_publication_date, "august")]',
	)
	assert.equal(filter.dateMonth("my.blog-post.date", 1), "[date.month(my.blog-post.date, 1)]")
})

test("supports dateMonthAfter", () => {
	assert.equal(
		filter.dateMonthAfter("document.first_publication_date", "February"),
		'[date.month-after(document.first_publication_date, "February")]',
	)
	assert.equal(
		filter.dateMonthAfter("document.last_publication_date", 6),
		"[date.month-after(document.last_publication_date, 6)]",
	)
})

test("supports dateMonthBefore", () => {
	assert.equal(
		filter.dateMonthBefore("document.first_publication_date", 8),
		"[date.month-before(document.first_publication_date, 8)]",
	)
	assert.equal(
		filter.dateMonthBefore("document.last_publication_date", "june"),
		'[date.month-before(document.last_publication_date, "june")]',
	)
})

test("supports dateYear", () => {
	assert.equal(
		filter.dateYear("document.first_publication_date", 2016),
		"[date.year(document.first_publication_date, 2016)]",
	)
})

test("supports dateHour", () => {
	assert.equal(
		filter.dateHour("document.first_publication_date", 12),
		"[date.hour(document.first_publication_date, 12)]",
	)
})

test("supports dateHourAfter", () => {
	assert.equal(
		filter.dateHourAfter("document.first_publication_date", 21),
		"[date.hour-after(document.first_publication_date, 21)]",
	)
})

test("supports dateHourBefore", () => {
	assert.equal(
		filter.dateHourBefore("document.first_publication_date", 10),
		"[date.hour-before(document.first_publication_date, 10)]",
	)
})

test("supports fulltext", () => {
	assert.equal(filter.fulltext("document", "banana"), '[fulltext(document, "banana")]')
	assert.equal(filter.fulltext("document", "banana apple"), '[fulltext(document, "banana apple")]')
	assert.equal(
		filter.fulltext("my.product.title", "phone"),
		'[fulltext(my.product.title, "phone")]',
	)
	assert.equal(
		filter.fulltext("my.product.description", '"quote"'),
		'[fulltext(my.product.description, "\\"quote\\"")]',
	)
})

test("supports geopointNear", () => {
	assert.equal(
		filter.geopointNear("my.restaurant.location", 9.656896299, -9.77508544, 10),
		"[geopoint.near(my.restaurant.location, 9.656896299, -9.77508544, 10)]",
	)
})

test("supports has", () => {
	assert.equal(filter.has("my.product.price"), "[has(my.product.price)]")
})

test("supports in", () => {
	assert.equal(
		filter.in("document.id", ["V9rIvCQAAB0ACq6y", "V9ZtvCcAALuRUzmO"]),
		'[in(document.id, ["V9rIvCQAAB0ACq6y", "V9ZtvCcAALuRUzmO"])]',
	)
	assert.equal(
		filter.in("my.page.uid", ["myuid1", "myuid2"]),
		'[in(my.page.uid, ["myuid1", "myuid2"])]',
	)
})

test("supports missing", () => {
	assert.equal(filter.missing("my.product.price"), "[missing(my.product.price)]")
})

test("supports not", () => {
	assert.equal(filter.not("document.type", "product"), '[not(document.type, "product")]')
	assert.equal(
		filter.not("document.tags", ["Macaron", "Cupcake"]),
		'[not(document.tags, ["Macaron", "Cupcake"])]',
	)
	assert.equal(filter.not("my.product.price", 50), "[not(my.product.price, 50)]")
	assert.equal(filter.not("my.product.out_of_stock", true), "[not(my.product.out_of_stock, true)]")
	assert.equal(
		filter.not("my.product.restock_date", new Date(1600000000000)),
		"[not(my.product.restock_date, 1600000000000)]",
	)
	assert.equal(
		filter.not("my.product.description", '"quote"'),
		'[not(my.product.description, "\\"quote\\"")]',
	)
})

test("supports numberGreaterThan", () => {
	assert.equal(
		filter.numberGreaterThan("my.rental.numberOfBedrooms", 2),
		"[number.gt(my.rental.numberOfBedrooms, 2)]",
	)
	assert.equal(
		filter.numberGreaterThan("my.product.price", 9.99),
		"[number.gt(my.product.price, 9.99)]",
	)
})

test("supports numberInRange", () => {
	assert.equal(
		filter.numberInRange("my.album.track-count", 7, 10),
		"[number.inRange(my.album.track-count, 7, 10)]",
	)
	assert.equal(
		filter.numberInRange("my.product.price", 9.99, 49.99),
		"[number.inRange(my.product.price, 9.99, 49.99)]",
	)
})

test("supports numberLessThan", () => {
	assert.equal(
		filter.numberLessThan("my.instructions.numberOfSteps", 10),
		"[number.lt(my.instructions.numberOfSteps, 10)]",
	)
	assert.equal(
		filter.numberLessThan("my.product.price", 49.99),
		"[number.lt(my.product.price, 49.99)]",
	)
})

test("supports similar", () => {
	assert.equal(filter.similar("VkRmhykAAFA6PoBj", 10), '[similar("VkRmhykAAFA6PoBj", 10)]')
})

test("supports has and missing as mapping functions", () => {
	const paths = ["my.product.price", "my.product.name"]
	assert.deepEqual(paths.map(filter.has), ["[has(my.product.price)]", "[has(my.product.name)]"])
	assert.deepEqual(paths.map(filter.missing), [
		"[missing(my.product.price)]",
		"[missing(my.product.name)]",
	])
})
