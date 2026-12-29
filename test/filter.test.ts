import assert from "node:assert/strict"
import { describe } from "node:test"

import { filter } from "@prismicio/client"

import { it } from "./it.ts"

describe("any", () => {
	it("supports strings", async () => {
		const res = filter.any("document.type", ["product", "blog-post"])
		assert.equal(res, '[any(document.type, ["product", "blog-post"])]')
	})

	it("supports booleans", async () => {
		const res = filter.any("my.product.out_of_stock", [true, false])
		assert.equal(res, "[any(my.product.out_of_stock, [true, false])]")
	})

	it("supports dates", async () => {
		const res = filter.any("my.product.restock_date", [
			new Date(1600000000000),
			new Date(1700000000000),
		])
		assert.equal(res, "[any(my.product.restock_date, [1600000000000, 1700000000000])]")
	})

	it("supports quotation marks", async () => {
		const res = filter.any("my.product.description", ['"quote"'])
		assert.equal(res, '[any(my.product.description, ["\\"quote\\""])]')
	})
})

describe("at", () => {
	it("supports string", async () => {
		const res = filter.at("document.type", "product")
		assert.equal(res, '[at(document.type, "product")]')
	})

	it("supports arrays", async () => {
		const res = filter.at("document.tags", ["Macaron", "Cupcake"])
		assert.equal(res, '[at(document.tags, ["Macaron", "Cupcake"])]')
	})

	it("supports numbers", async () => {
		const res = filter.at("my.product.price", 50)
		assert.equal(res, "[at(my.product.price, 50)]")
	})

	it("supports booleans", async () => {
		const res = filter.at("my.product.out_of_stock", true)
		assert.equal(res, "[at(my.product.out_of_stock, true)]")
	})

	it("supports dates", async () => {
		const res = filter.at("my.product.restock_date", new Date(1600000000000))
		assert.equal(res, "[at(my.product.restock_date, 1600000000000)]")
	})

	it("supports quotation marks", async () => {
		const res = filter.at("my.product.description", '"quote"')
		assert.equal(res, '[at(my.product.description, "\\"quote\\"")]')
	})
})

describe("dateAfter", () => {
	it("supports ISO dates", async () => {
		const res = filter.dateAfter("document.first_publication_date", "2017-05-18T17:00:00-0500")
		assert.equal(res, '[date.after(document.first_publication_date, "2017-05-18T17:00:00-0500")]')
	})

	it("supports timestamps", async () => {
		const res = filter.dateAfter("document.last_publication_date", 1495080000000)
		assert.equal(res, "[date.after(document.last_publication_date, 1495080000000)]")
	})

	it("supports date strings", async () => {
		const res = filter.dateAfter("my.article.release-date", "2017-01-22")
		assert.equal(res, '[date.after(my.article.release-date, "2017-01-22")]')
	})

	it("supports Date objects", async () => {
		const res = filter.dateAfter("my.article.release-date", Date.parse("2017-01-22"))
		assert.equal(res, "[date.after(my.article.release-date, 1485043200000)]")
	})
})

describe("dateBefore", () => {
	it("supports ISO dates", async () => {
		const res = filter.dateBefore("document.first_publication_date", "2016-09-19T14:00:00-0400")
		assert.equal(res, '[date.before(document.first_publication_date, "2016-09-19T14:00:00-0400")]')
	})

	it("supports timestamps", async () => {
		const res = filter.dateBefore("document.last_publication_date", 1476504000000)
		assert.equal(res, "[date.before(document.last_publication_date, 1476504000000)]")
	})

	it("supports date strings", async () => {
		const res = filter.dateBefore("my.post.date", "2017-02-24")
		assert.equal(res, '[date.before(my.post.date, "2017-02-24")]')
	})

	it("supports Date objects", async () => {
		const res = filter.dateBefore("my.post.date", Date.parse("2017-02-24"))
		assert.equal(res, "[date.before(my.post.date, 1487894400000)]")
	})
})

describe("dateBetween", () => {
	it("supports date strings", async () => {
		const res = filter.dateBetween("document.first_publication_date", "2017-01-16", "2017-01-20")
		assert.equal(res, '[date.between(document.first_publication_date, "2017-01-16", "2017-01-20")]')
	})

	it("supports ISO dates", async () => {
		const res = filter.dateBetween(
			"document.last_publication_date",
			"2016-09-15T05:30:00+0100",
			"2017-10-15T11:45:00+0100",
		)
		assert.equal(
			res,
			'[date.between(document.last_publication_date, "2016-09-15T05:30:00+0100", "2017-10-15T11:45:00+0100")]',
		)
	})

	it("supports timestamps", async () => {
		const res = filter.dateBetween("my.query-fields.date", 1483074000000, 1483333200000)
		assert.equal(res, "[date.between(my.query-fields.date, 1483074000000, 1483333200000)]")
	})

	it("supports Date objects", async () => {
		const res = filter.dateBetween(
			"my.query-fields.date",
			new Date(1583074000000),
			new Date(1583333200000),
		)
		assert.equal(res, "[date.between(my.query-fields.date, 1583074000000, 1583333200000)]")
	})
})

describe("dateDayOfMonth", () => {
	it("supports day number", async () => {
		const res = filter.dateDayOfMonth("document.first_publication_date", 22)
		assert.equal(res, "[date.day-of-month(document.first_publication_date, 22)]")
	})
})

describe("dateDayOfMonthAfter", () => {
	it("supports day number", async () => {
		const res = filter.dateDayOfMonthAfter("document.first_publication_date", 22)
		assert.equal(res, "[date.day-of-month-after(document.first_publication_date, 22)]")
	})
})

describe("dateDayOfMonthBefore", () => {
	it("supports day number", async () => {
		const res = filter.dateDayOfMonthBefore("document.first_publication_date", 20)
		assert.equal(res, "[date.day-of-month-before(document.first_publication_date, 20)]")
	})
})

describe("dateDayOfWeek", () => {
	it("supports string names", async () => {
		const res = filter.dateDayOfWeek("document.first_publication_date", "monday")
		assert.equal(res, '[date.day-of-week(document.first_publication_date, "monday")]')
	})

	it("supports abbreviated names", async () => {
		const res = filter.dateDayOfWeek("document.last_publication_date", "sun")
		assert.equal(res, '[date.day-of-week(document.last_publication_date, "sun")]')
	})

	it("supports day numbers", async () => {
		const res = filter.dateDayOfWeek("my.concert.show-date", 5)
		assert.equal(res, "[date.day-of-week(my.concert.show-date, 5)]")
	})
})

describe("dateDayOfWeekAfter", () => {
	it("supports string names", async () => {
		const res = filter.dateDayOfWeekAfter("document.first_publication_date", "fri")
		assert.equal(res, '[date.day-of-week-after(document.first_publication_date, "fri")]')
	})

	it("supports day numbers", async () => {
		const res = filter.dateDayOfWeekAfter("my.blog-post.date", 2)
		assert.equal(res, "[date.day-of-week-after(my.blog-post.date, 2)]")
	})
})

describe("dateDayOfWeekBefore", () => {
	it("supports string names", async () => {
		const res = filter.dateDayOfWeekBefore("document.first_publication_date", "Wed")
		assert.equal(res, '[date.day-of-week-before(document.first_publication_date, "Wed")]')
	})

	it("supports day numbers", async () => {
		const res = filter.dateDayOfWeekBefore("my.page.release-date", 6)
		assert.equal(res, "[date.day-of-week-before(my.page.release-date, 6)]")
	})
})

describe("dateMonth", () => {
	it("supports month names", async () => {
		const res = filter.dateMonth("document.first_publication_date", "august")
		assert.equal(res, '[date.month(document.first_publication_date, "august")]')
	})

	it("supports month numbers", async () => {
		const res = filter.dateMonth("my.blog-post.date", 1)
		assert.equal(res, "[date.month(my.blog-post.date, 1)]")
	})
})

describe("dateMonthAfter", () => {
	it("supports month names", async () => {
		const res = filter.dateMonthAfter("document.first_publication_date", "February")
		assert.equal(res, '[date.month-after(document.first_publication_date, "February")]')
	})

	it("supports month numbers", async () => {
		const res = filter.dateMonthAfter("document.last_publication_date", 6)
		assert.equal(res, "[date.month-after(document.last_publication_date, 6)]")
	})
})

describe("dateMonthBefore", () => {
	it("supports month numbers", async () => {
		const res = filter.dateMonthBefore("document.first_publication_date", 8)
		assert.equal(res, "[date.month-before(document.first_publication_date, 8)]")
	})

	it("supports month names", async () => {
		const res = filter.dateMonthBefore("document.last_publication_date", "june")
		assert.equal(res, '[date.month-before(document.last_publication_date, "june")]')
	})
})

describe("dateYear", () => {
	it("supports year number", async () => {
		const res = filter.dateYear("document.first_publication_date", 2016)
		assert.equal(res, "[date.year(document.first_publication_date, 2016)]")
	})
})

describe("dateHour", () => {
	it("supports hour number", async () => {
		const res = filter.dateHour("document.first_publication_date", 12)
		assert.equal(res, "[date.hour(document.first_publication_date, 12)]")
	})
})

describe("dateHourAfter", () => {
	it("supports hour number", async () => {
		const res = filter.dateHourAfter("document.first_publication_date", 21)
		assert.equal(res, "[date.hour-after(document.first_publication_date, 21)]")
	})
})

describe("dateHourBefore", () => {
	it("supports hour number", async () => {
		const res = filter.dateHourBefore("document.first_publication_date", 10)
		assert.equal(res, "[date.hour-before(document.first_publication_date, 10)]")
	})
})

describe("fulltext", () => {
	it("supports single word", async () => {
		const res = filter.fulltext("document", "banana")
		assert.equal(res, '[fulltext(document, "banana")]')
	})

	it("supports phrases", async () => {
		const res = filter.fulltext("document", "banana apple")
		assert.equal(res, '[fulltext(document, "banana apple")]')
	})

	it("supports custom fields", async () => {
		const res = filter.fulltext("my.product.title", "phone")
		assert.equal(res, '[fulltext(my.product.title, "phone")]')
	})

	it("supports quotation marks", async () => {
		const res = filter.fulltext("my.product.description", '"quote"')
		assert.equal(res, '[fulltext(my.product.description, "\\"quote\\"")]')
	})
})

describe("geopointNear", () => {
	it("supports coordinates", async () => {
		const res = filter.geopointNear("my.restaurant.location", 9.656896299, -9.77508544, 10)
		assert.equal(res, "[geopoint.near(my.restaurant.location, 9.656896299, -9.77508544, 10)]")
	})
})

describe("has", () => {
	it("returns filter string", async () => {
		const res = filter.has("my.product.price")
		assert.equal(res, "[has(my.product.price)]")
	})
})

describe("in", () => {
	it("supports string ids", async () => {
		const res = filter.in("document.id", ["V9rIvCQAAB0ACq6y", "V9ZtvCcAALuRUzmO"])
		assert.equal(res, '[in(document.id, ["V9rIvCQAAB0ACq6y", "V9ZtvCcAALuRUzmO"])]')
	})

	it("supports uids", async () => {
		const res = filter.in("my.page.uid", ["myuid1", "myuid2"])
		assert.equal(res, '[in(my.page.uid, ["myuid1", "myuid2"])]')
	})
})

describe("missing", () => {
	it("returns filter string", async () => {
		const res = filter.missing("my.product.price")
		assert.equal(res, "[missing(my.product.price)]")
	})
})

describe("not", () => {
	it("supports strings", async () => {
		const res = filter.not("document.type", "product")
		assert.equal(res, '[not(document.type, "product")]')
	})

	it("supports arrays", async () => {
		const res = filter.not("document.tags", ["Macaron", "Cupcake"])
		assert.equal(res, '[not(document.tags, ["Macaron", "Cupcake"])]')
	})

	it("supports numbers", async () => {
		const res = filter.not("my.product.price", 50)
		assert.equal(res, "[not(my.product.price, 50)]")
	})

	it("supports booleans", async () => {
		const res = filter.not("my.product.out_of_stock", true)
		assert.equal(res, "[not(my.product.out_of_stock, true)]")
	})

	it("supports dates", async () => {
		const res = filter.not("my.product.restock_date", new Date(1600000000000))
		assert.equal(res, "[not(my.product.restock_date, 1600000000000)]")
	})

	it("supports quotation marks", async () => {
		const res = filter.not("my.product.description", '"quote"')
		assert.equal(res, '[not(my.product.description, "\\"quote\\"")]')
	})
})

describe("numberGreaterThan", () => {
	it("supports integers", async () => {
		const res = filter.numberGreaterThan("my.rental.numberOfBedrooms", 2)
		assert.equal(res, "[number.gt(my.rental.numberOfBedrooms, 2)]")
	})

	it("supports decimals", async () => {
		const res = filter.numberGreaterThan("my.product.price", 9.99)
		assert.equal(res, "[number.gt(my.product.price, 9.99)]")
	})
})

describe("numberInRange", () => {
	it("supports integer range", async () => {
		const res = filter.numberInRange("my.album.track-count", 7, 10)
		assert.equal(res, "[number.inRange(my.album.track-count, 7, 10)]")
	})

	it("supports decimal range", async () => {
		const res = filter.numberInRange("my.product.price", 9.99, 49.99)
		assert.equal(res, "[number.inRange(my.product.price, 9.99, 49.99)]")
	})
})

describe("numberLessThan", () => {
	it("supports integers", async () => {
		const res = filter.numberLessThan("my.instructions.numberOfSteps", 10)
		assert.equal(res, "[number.lt(my.instructions.numberOfSteps, 10)]")
	})

	it("supports decimals", async () => {
		const res = filter.numberLessThan("my.product.price", 49.99)
		assert.equal(res, "[number.lt(my.product.price, 49.99)]")
	})
})

describe("similar", () => {
	it("returns filter string", async () => {
		const res = filter.similar("VkRmhykAAFA6PoBj", 10)
		assert.equal(res, '[similar("VkRmhykAAFA6PoBj", 10)]')
	})
})
