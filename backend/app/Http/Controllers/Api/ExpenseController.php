<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ExpenseRequest;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\JsonResponse;

class ExpenseController extends Controller
{
    private function currentUser(): User
    {
        return User::firstOrFail();
    }

    /**
     * Display a listing of the resource.
     */
    public function index(\Illuminate\Http\Request $request): Collection
    {
        $validated = $request->validate([
            'date' => ['sometimes', 'required', 'date_format:Y-m-d'],
        ]);

        $expenses = $this->currentUser()
            ->expenses()
            ->with('category');

        if (isset($validated['date'])) {
            $expenses->whereDate('expense_date', $validated['date']);
        }

        return $expenses
            ->latest('expense_date')
            ->latest('id')
            ->get();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(ExpenseRequest $request): JsonResponse
    {
        try {

            $expense = $this->currentUser()
                ->expenses()
                ->create($request->validated());

            return response()->json($expense->load('category'), 201);
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessages(),
                'message' => 'Something went wrong.',
            ]);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return $this->currentUser()
            ->expenses()
            ->with('category')
            ->findOrFail($id);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $expense = $this->currentUser()->expenses()->findOrFail($id);
        $expense->update($request->validated());

        return $expense->load('category');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $expense = $this->currentUser()->expenses()->findOrFail($id);
        $expense->delete();

        return response()->noContent();
    }
}
