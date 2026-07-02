<?php

use App\Helpers\NepaliDateHelper;

if (!function_exists('bsDate')) {
    function bsDate($date, string $format = 'Y-m-d'): string
    {
        return NepaliDateHelper::toBS($date, $format) ?? '';
    }
}

if (!function_exists('adDate')) {
    function adDate(?string $bsDate): ?\Carbon\Carbon
    {
        return NepaliDateHelper::toAD($bsDate);
    }
}

if (!function_exists('bsDateTime')) {
    function bsDateTime($date, string $dateFormat = 'Y, F d', string $timeFormat = 'h:i A'): string
    {
        if (! $date) {
            return '';
        }

        $bsPart = bsDate($date, $dateFormat);

        try {
            $timePart = $date instanceof \DateTimeInterface
                ? $date->format($timeFormat)
                : \Carbon\Carbon::parse((string) $date)->format($timeFormat);
        } catch (\Throwable) {
            $timePart = '';
        }

        return trim($bsPart . ' ' . $timePart);
    }
}

if (!function_exists('logoVersion')) {
    function logoVersion(): string
    {
        return \Illuminate\Support\Facades\Cache::remember('brand:logo_version', 600, function () {
            try {
                if (!class_exists(\App\Models\SiteSetting::class)) { return (string) time(); }
                $logoPath = \App\Models\SiteSetting::query()
                    ->where('key', 'site_logo')
                    ->value('value');

                if ($logoPath && \Illuminate\Support\Facades\Storage::disk('public')->exists($logoPath)) {
                    return (string) \Illuminate\Support\Facades\Storage::disk('public')->lastModified($logoPath);
                }
            } catch (\Throwable) {
            }

            return (string) time();
        });
    }
}

if (!function_exists('publicStorageUrl')) {
    function publicStorageUrl(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        return asset('storage/' . ltrim($path, '/'));
    }
}
