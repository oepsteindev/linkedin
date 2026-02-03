<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminAuth
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $adminKey = $request->header('x-admin-key');
        $expectedKey = config('app.admin_key', env('ADMIN_KEY'));

        if (!$adminKey || $adminKey !== $expectedKey) {
            return response()->json([
                'error' => 'Unauthorized. Invalid or missing admin key.'
            ], 401);
        }

        return $next($request);
    }
}
