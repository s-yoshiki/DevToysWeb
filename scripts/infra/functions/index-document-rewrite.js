// Pages merged into another tool (ADR 0012). Copied from
// apps/web/src/libs/domain/legacy-paths.ts, whose test fails when they differ.
const legacyToolPaths = {
  'network/ipv4-subnet-calculator': 'network/cidr-calculator/',
  'network/connection-info': 'device/device-info/',
  'images/image-format-converter': 'images/image-converter/',
  'images/image-compressor': 'images/image-converter/',
  'calculators/scientific-calculator': 'calculators/calculator/?mode=scientific',
};

// CloudFront Functions invokes this global entry point.
// Called by the CloudFront runtime.
function handler(event) {
  const request = event.request;
  const uri = request.uri;

  // The SPA has no page at the root, so send visitors to the default locale.
  if (uri === '/') {
    return {
      statusCode: 301,
      statusDescription: 'Moved Permanently',
      headers: { location: { value: '/ja/' } },
    };
  }

  const page = /^\/(ja|en)\/([^/]+\/[^/]+)\/?$/.exec(uri);
  const moved = page && legacyToolPaths[page[2]];
  if (moved) {
    const query = serializeQuerystring(request.querystring);
    const separator = moved.indexOf('?') === -1 ? '?' : '&';
    return {
      statusCode: 301,
      statusDescription: 'Moved Permanently',
      headers: { location: { value: `/${page[1]}/${moved}${query ? separator + query : ''}` } },
    };
  }

  if (uri.endsWith('/')) {
    request.uri = `${uri}index.html`;
    return request;
  }

  // The prerender writes `<route>/index.html` and the router uses
  // `trailingSlash: 'always'`, so the canonical form always ends in a slash.
  // Without this redirect a shared or hand-typed `/en/tool` misses in S3 and
  // comes back as the 404 page.
  const lastSegment = uri.slice(uri.lastIndexOf('/') + 1);
  if (lastSegment.indexOf('.') === -1) {
    const query = serializeQuerystring(request.querystring);
    return {
      statusCode: 301,
      statusDescription: 'Moved Permanently',
      headers: { location: { value: `${uri}/${query ? `?${query}` : ''}` } },
    };
  }

  return request;
}

// Rebuilds the original query string so the redirect does not drop parameters.
// The cloudfront-js-2.0 runtime rejects `for...of`, so index loops only here.
function serializeQuerystring(querystring) {
  const parts = [];
  for (const key in querystring) {
    const parameter = querystring[key];
    if (parameter.multiValue) {
      for (let i = 0; i < parameter.multiValue.length; i++) {
        const entry = parameter.multiValue[i];
        parts.push(entry.value === '' ? key : `${key}=${entry.value}`);
      }
    } else {
      parts.push(parameter.value === '' ? key : `${key}=${parameter.value}`);
    }
  }
  return parts.join('&');
}
