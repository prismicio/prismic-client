export class PrismicError<Response> extends Error {
	url?: string
	response: Response

	constructor(
		message = "An invalid API response was returned",
		url: string | undefined,
		response: Response,
	) {
		super(message)
		this.url = url
		this.response = response
	}
}

type Body<Type extends string = string> = { type: Type; message: string }
type Position = { line: number; column: number; id: number; location: string }

export class ForbiddenError<TResponse = Body | { error: string }> extends PrismicError<TResponse> {}
export class NotFoundError<TResponse = undefined> extends PrismicError<TResponse> {}
export class RepositoryNotFoundError<TResponse = undefined> extends NotFoundError<TResponse> {}
export class InvalidDataError<TResponse = undefined> extends PrismicError<TResponse> {}
export class ParsingError<
	TResponse = Body<"parsing-error"> & { pos: Position },
> extends PrismicError<TResponse> {}
export class RefExpiredError<
	TResponse = Body<"api_validation_error">,
> extends ForbiddenError<TResponse> {}
export class RefNotFoundError<
	TResponse = Body<"api_notfound_error">,
> extends ForbiddenError<TResponse> {}
export class PreviewTokenExpiredError<
	TResponse = Body<"api_security_error">,
> extends ForbiddenError<TResponse> {}
