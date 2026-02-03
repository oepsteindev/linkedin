<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreReportRequest;
use App\Http\Requests\UpdateReportStatusRequest;
use App\Models\ScamReport;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    /**
     * Display a listing of scam reports with pagination and filtering.
     */
    public function index(Request $request)
    {
        $query = ScamReport::query();

        // Filter by status if provided
        if ($request->has('status') && $request->status) {
            $query->where('status', $request->status);
        }

        // Get pagination parameters
        $page = $request->input('page', 1);
        $pageSize = $request->input('pageSize', 20);

        // Order by newest first
        $query->orderBy('created_at', 'desc');

        // Paginate results
        $reports = $query->paginate($pageSize, ['*'], 'page', $page);

        return response()->json([
            'items' => $reports->items(),
            'page' => $reports->currentPage(),
            'pageSize' => $reports->perPage(),
            'total' => $reports->total(),
        ]);
    }

    /**
     * Store a newly created scam report.
     */
    public function store(StoreReportRequest $request)
    {
        $report = ScamReport::create($request->validated());

        return response()->json([
            'id' => $report->id,
            'status' => $report->status,
        ], 201);
    }

    /**
     * Update the status of a scam report.
     */
    public function updateStatus(UpdateReportStatusRequest $request, $id)
    {
        $report = ScamReport::findOrFail($id);
        $report->update(['status' => $request->validated()['status']]);

        return response()->json([
            'id' => $report->id,
            'status' => $report->status,
        ]);
    }

    /**
     * Delete a scam report.
     */
    public function destroy($id)
    {
        $report = ScamReport::findOrFail($id);
        $report->delete();

        return response()->json([
            'message' => 'Report deleted successfully',
        ]);
    }
}
