import { warn } from "./internal.js"
import { version } from "./version.js"

export interface Ordering {
	field: string
	direction?: "asc" | "desc"
}
export interface Route {
	type: string
	uid?: string
	lang?: string
	path: string
	resolvers?: Record<string, string>
}
export interface QueryParams {
	accessToken?: string
	pageSize?: number
	page?: number
	after?: string
	fetch?: string | string[]
	fetchLinks?: string | string[]
	graphQuery?: string
	lang?: string
	orderings?: string | Ordering | (string | Ordering)[]
	routes?: Route | string | (Route | string)[]
	brokenRoute?: string
}
export type BuildQueryURLArgs = QueryParams & {
	ref: string
	integrationFieldsRef?: string
	filters?: string | string[]
	/**
	 * @deprecated Renamed to `filters`. Ensure the value is an array of filters, not a single,
	 *   non-array filter.
	 */
	predicates?: string | string[]
}

const toList = <T>(value: T | T[]): T[] => (Array.isArray(value) ? value : [value])

function formatOrdering(ordering: Ordering | string): string {
	if (typeof ordering === "object") {
		return ordering.direction === "desc" ? `${ordering.field} desc` : ordering.field
	}
	if (process.env.NODE_ENV === "development") {
		const [field, direction] = ordering.split(" ")
		const suffix = direction === "desc" ? ', direction: "desc"' : ""
		warn(
			"orderings-must-be-an-array-of-objects",
			`A string value was provided to the \`orderings\` query parameter. Strings are deprecated. Please convert it to the object form: { field: "${field}"${suffix} }.`,
		)
	}
	return ordering
}

/** Builds a query's URL without a client. */
export function buildQueryURL(endpoint: string, args: BuildQueryURLArgs): string {
	const { filters, predicates, orderings, routes } = args
	const url = new URL("documents/search", endpoint.replace(/\/?$/, "/"))
	if (process.env.NODE_ENV === "development") {
		if (typeof filters === "string" && filters) {
			warn(
				"filters-must-be-an-array",
				`A non-array value was provided to the \`filters\` query parameter (\`${filters}\`). Non-array values are deprecated. Please convert it to an array.`,
			)
		}
		if (typeof orderings === "string") {
			warn(
				"orderings-must-be-an-array-of-objects",
				"A string value was provided to the `orderings` query parameter. Strings are deprecated. Please convert it to an array of objects.",
			)
		}
	}
	for (const filter of [filters || [], predicates || []].flat()) {
		url.searchParams.append("q", `[${filter}]`)
	}
	const params = {
		...args,
		filters: undefined,
		predicates: undefined,
		orderings: orderings == null ? orderings : `[${toList(orderings).map(formatOrdering)}]`,
		routes: typeof routes === "object" ? JSON.stringify(toList(routes)) : routes,
		"x-c": `js-${version}`,
		"x-d": process.env.NODE_ENV === "development" ? 1 : undefined,
	}
	for (const [name, value] of Object.entries(params)) {
		if (value != null)
			url.searchParams.set(name === "accessToken" ? "access_token" : name, String(value))
	}
	return url.toString()
}

const format = (value: unknown): string => {
	if (Array.isArray(value)) return `[${value.map(format).join(", ")}]`
	if (typeof value === "string") return `"${value.replace(/"/g, '\\"')}"`
	return String(value instanceof Date ? value.getTime() : value)
}
const at =
	<Args extends unknown[]>(name: string) =>
	(path: string, ...args: Args): string =>
		`[${name}(${[path || [], args.map(format)].flat().join(", ")})]`

type Value = string | number | boolean | Date
type Moment = string | number | Date
type Name = string | number

export const filter = {
	/**
	 * Matches documents where a field equals a value.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#at}
	 */
	at: at<[value: Value | string[]]>("at"),
	/**
	 * Matches documents where a field doesn't equal a value.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#not}
	 */
	not: at<[value: Value | string[]]>("not"),
	/**
	 * Matches documents where a field equals any of the given values.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#any}
	 */
	any: at<[values: Value[]]>("any"),
	/**
	 * Matches documents with any of the given IDs or UIDs.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#in}
	 */
	in: at<[values: string[]]>("in"),
	/**
	 * Matches documents containing the given words, such as for site search.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#fulltext}
	 */
	fulltext: at<[searchTerms: string]>("fulltext"),
	/**
	 * Matches documents where a field is filled.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#has}
	 */
	has: (path: string): string => at("has")(path),
	/**
	 * Matches documents where a field is empty.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#missing}
	 */
	missing: (path: string): string => at("missing")(path),
	/**
	 * Matches documents like another one, such as for related posts.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#similar}
	 */
	similar: (id: string, value: number): string => at("similar")("", id, value),
	/**
	 * Matches documents near a location, such as for a store finder.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#geopointnear}
	 */
	geopointNear: at<[latitude: number, longitude: number, radius: number]>("geopoint.near"),
	/**
	 * Matches documents where a number is below a limit.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#numberlessthan}
	 */
	numberLessThan: at<[value: number]>("number.lt"),
	/**
	 * Matches documents where a number is above a limit.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#numbergreaterthan}
	 */
	numberGreaterThan: at<[value: number]>("number.gt"),
	/**
	 * Matches documents where a number is within a range.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#numberinrange}
	 */
	numberInRange: at<[lowerLimit: number, upperLimit: number]>("number.inRange"),
	/**
	 * Matches documents dated after a given date.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#dateafter}
	 */
	dateAfter: at<[date: Moment]>("date.after"),
	/**
	 * Matches documents dated before a given date.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#datebefore}
	 */
	dateBefore: at<[date: Moment]>("date.before"),
	/**
	 * Matches documents dated between two dates.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#datebetween}
	 */
	dateBetween: at<[startDate: Moment, endDate: Moment]>("date.between"),
	/**
	 * Matches documents dated on a day of the month.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#datedayofmonth}
	 */
	dateDayOfMonth: at<[day: number]>("date.day-of-month"),
	/**
	 * Matches documents dated after a day of the month.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#datedayofmonthafter}
	 */
	dateDayOfMonthAfter: at<[day: number]>("date.day-of-month-after"),
	/**
	 * Matches documents dated before a day of the month.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#datedayofmonthbefore}
	 */
	dateDayOfMonthBefore: at<[day: number]>("date.day-of-month-before"),
	/**
	 * Matches documents dated on a day of the week.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#datedayofweek}
	 */
	dateDayOfWeek: at<[day: Name]>("date.day-of-week"),
	/**
	 * Matches documents dated after a day of the week.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#datedayofweekafter}
	 */
	dateDayOfWeekAfter: at<[day: Name]>("date.day-of-week-after"),
	/**
	 * Matches documents dated before a day of the week.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#datedayofweekbefore}
	 */
	dateDayOfWeekBefore: at<[day: Name]>("date.day-of-week-before"),
	/**
	 * Matches documents dated in a month.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#datemonth}
	 */
	dateMonth: at<[month: Name]>("date.month"),
	/**
	 * Matches documents dated after a month.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#datemonthafter}
	 */
	dateMonthAfter: at<[month: Name]>("date.month-after"),
	/**
	 * Matches documents dated before a month.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#datemonthbefore}
	 */
	dateMonthBefore: at<[month: Name]>("date.month-before"),
	/**
	 * Matches documents dated in a year.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#dateyear}
	 */
	dateYear: at<[year: number]>("date.year"),
	/**
	 * Matches documents dated in an hour of the day.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#datehour}
	 */
	dateHour: at<[hour: number]>("date.hour"),
	/**
	 * Matches documents dated after an hour of the day.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#datehourafter}
	 */
	dateHourAfter: at<[hour: number]>("date.hour-after"),
	/**
	 * Matches documents dated before an hour of the day.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#datehourbefore}
	 */
	dateHourBefore: at<[hour: number]>("date.hour-before"),
}
/** @deprecated Renamed to `filter`. */
export const predicate: typeof filter = filter
