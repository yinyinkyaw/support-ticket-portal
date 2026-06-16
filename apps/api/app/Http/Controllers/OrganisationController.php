<?php

namespace App\Http\Controllers;

use App\Http\Resources\OrganisationResource;
use App\Models\Organisation;
use Illuminate\Http\Request;

class OrganisationController extends Controller
{
    public function index(Request $request)
    {
        $organisations = Organisation::all();

        return OrganisationResource::collection($organisations);
    }
}
