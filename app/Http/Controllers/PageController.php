<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    public function dashboard(): Response
    {
        return Inertia::render('Dashboard');
    }

    public function editor(): Response
    {
        return Inertia::render('Editor');
    }

    public function settings(): Response
    {
        return Inertia::render('Settings');
    }
}
