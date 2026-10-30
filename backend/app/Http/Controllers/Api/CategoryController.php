<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Http\Requests\CategoryRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

class CategoryController extends Controller
{
    private function currentUser(): User
    {
        return User::firstOrfail();
    }
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return $this->currentUser()
            ->categories()
            ->orderBy('name')
            ->get();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(CategoryRequest $request): JsonResponse
    {
        $category = $this->currentUser()
            ->categories()
            ->create($request->validated());

        return response()->json($category, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return $this->currentUser()->categories()->findOrfail($id);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(CategoryRequest $request, string $id)
    {
        $category = $this->currentUser()->categories()->findOrFail($id);
        $category->update($request->validated());

        return $category;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id): Response|JsonResponse
    {
        $category = $this->currentUser()->categories()->findOrfail($id);

        if ($category->expenses()->exists()) {
            return response()->json(
                ['message'=>'Cannot delete a category that still has expenses'],
                409
            );
        }

        $category->delete();

        return response()->noContent();
    }
}
