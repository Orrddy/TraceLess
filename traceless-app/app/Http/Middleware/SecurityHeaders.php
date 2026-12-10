<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Baseline browser hardening for every response.
 *
 * The policy is deliberately compatible with Livewire and Alpine: both evaluate
 * expressions at runtime, so script-src allows inline and eval. Everything that
 * does not need to be permissive is locked down: no objects, no framing, no
 * base-uri rewriting, forms post only to this origin.
 *
 * HSTS is only sent over HTTPS, so local HTTP development is unaffected.
 */
class SecurityHeaders
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        $headers = [
            'X-Content-Type-Options' => 'nosniff',
            'X-Frame-Options' => 'DENY',
            'Referrer-Policy' => 'strict-origin-when-cross-origin',
            'Permissions-Policy' => 'camera=(), microphone=(), geolocation=(), payment=()',
            'Cross-Origin-Opener-Policy' => 'same-origin',
            'Content-Security-Policy' => $this->contentSecurityPolicy(),
        ];

        if ($request->isSecure()) {
            $headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains';
        }

        foreach ($headers as $name => $value) {
            if (! $response->headers->has($name)) {
                $response->headers->set($name, $value);
            }
        }

        return $response;
    }

    private function contentSecurityPolicy(): string
    {
        return implode('; ', [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.crisp.chat",
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://*.crisp.chat",
            "font-src 'self' https://fonts.gstatic.com https://*.crisp.chat data:",
            "img-src 'self' https://*.crisp.chat data:",
            "media-src 'self'",
            "connect-src 'self' ws: wss: https://*.crisp.chat wss://*.crisp.chat https://api.pwnedpasswords.com https://ipinfo.io",
            "object-src 'none'",
            "base-uri 'self'",
            "form-action 'self'",
            "frame-ancestors 'none'",
            "frame-src 'self' https://*.crisp.chat",
            "worker-src 'self' blob:",
        ]);
    }
}
