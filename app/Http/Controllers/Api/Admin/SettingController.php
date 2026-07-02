<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $settings = [
            ['id' => 1, 'key' => 'college_name', 'value' => 'Manmohan Memorial Polytechnic', 'label' => 'College Name', 'type' => 'text', 'group' => 'general'],
            ['id' => 2, 'key' => 'address', 'value' => 'Hatimuda, Morang, Nepal', 'label' => 'Address', 'type' => 'text', 'group' => 'general'],
            ['id' => 3, 'key' => 'contact', 'value' => 'info@mmp.edu.np', 'label' => 'Contact', 'type' => 'text', 'group' => 'general'],
        ];

        return response()->json(['success' => true, 'data' => $settings]);
    }
}
