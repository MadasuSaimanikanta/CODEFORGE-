
import { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate, useParams } from "react-router";
import axiosClient from "../utils/axiosClient";

// --------------------
// Zod Schema
// --------------------

const problemSchema = z.object({
  title: z.string().min(1, "Title is required"),

  description: z.string().min(1, "Description is required"),

  difficulty: z.enum(["easy", "medium", "hard"], {
    required_error: "Difficulty is required",
  }),

  tags: z.enum(["array", "linkedList", "graph", "dp"], {
    required_error: "Tag is required",
  }),

  visibleTestCases: z
    .array(
      z.object({
        input: z.string().min(1, "Input is required"),
        output: z.string().min(1, "Output is required"),
        explanation: z.string().min(1, "Explanation is required"),
      })
    )
    .min(1, "At least one visible test case is required"),

  hiddenTestCases: z
    .array(
      z.object({
        input: z.string().min(1, "Input is required"),
        output: z.string().min(1, "Output is required"),
      })
    )
    .min(1, "At least one hidden test case is required"),

  startCode: z
    .array(
      z.object({
        language: z.enum(["cpp", "java", "javascript"]),
        initialCode: z.string().min(1, "Initial code is required"),
      })
    )
    .length(3, "All three languages are required"),

  referenceSolution: z
    .array(
      z.object({
        language: z.enum(["cpp", "java", "javascript"]),
        completeCode: z.string().min(1, "Complete code is required"),
      })
    )
    .length(3, "All three languages are required"),
});


// --------------------
// Language configuration
// --------------------

const languages = [
  { value: "cpp", label: "C++" },
  { value: "java", label: "Java" },
  { value: "javascript", label: "JavaScript" },
];


// --------------------
// Component
// --------------------

function AdminUpdateProblem() {
  const { problemId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(problemSchema),

    defaultValues: {
      title: "",
      description: "",
      difficulty: "easy",
      tags: "array",

      visibleTestCases: [
        {
          input: "",
          output: "",
          explanation: "",
        },
      ],

      hiddenTestCases: [
        {
          input: "",
          output: "",
        },
      ],

      startCode: languages.map((language) => ({
        language: language.value,
        initialCode: "",
      })),

      referenceSolution: languages.map((language) => ({
        language: language.value,
        completeCode: "",
      })),
    },
  });


  // --------------------
  // Field Arrays
  // --------------------

  const {
    fields: visibleFields,
    append: appendVisible,
    remove: removeVisible,
  } = useFieldArray({
    control,
    name: "visibleTestCases",
  });

  const {
    fields: hiddenFields,
    append: appendHidden,
    remove: removeHidden,
  } = useFieldArray({
    control,
    name: "hiddenTestCases",
  });


  // --------------------
  // Fetch Problem
  // --------------------

  useEffect(() => {
    fetchProblem();
  }, [problemId]);


  const fetchProblem = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data } = await axiosClient.get(
        `/problem/getproblemByIdAdmin/${problemId}`
      );

      console.log("Problem received:", data);

      /*
        Backend should return:

        startCode: [
          {
            language: "cpp",
            initialCode: "..."
          },
          {
            language: "java",
            initialCode: "..."
          },
          {
            language: "javascript",
            initialCode: "..."
          }
        ]

        referenceSolution: [
          {
            language: "cpp",
            completeCode: "..."
          },
          ...
        ]
      */

      reset({
        title: data.title || "",
        description: data.description || "",
        difficulty: data.difficulty || "easy",
        tags: data.tags || "array",

        visibleTestCases:
          data.visibleTestCases?.map((testCase) => ({
            input: testCase.input || "",
            output: testCase.output || "",
            explanation: testCase.explanation || "",
          })) || [],

        hiddenTestCases:
          data.hiddenTestCases?.map((testCase) => ({
            input: testCase.input || "",
            output: testCase.output || "",
          })) || [],

        startCode: languages.map((lang) => {
          const existingCode = data.startCode?.find(
            (code) => code.language === lang.value
          );

          return {
            language: lang.value,
            initialCode: existingCode?.initialCode || "",
          };
        }),

        referenceSolution: languages.map((lang) => {
          const existingSolution = data.referenceSolution?.find(
            (solution) => solution.language === lang.value
          );

          return {
            language: lang.value,
            completeCode: existingSolution?.completeCode || "",
          };
        }),
      });
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Failed to fetch problem"
      );
    } finally {
      setLoading(false);
    }
  };


  // --------------------
  // Submit Update
  // --------------------

  const onSubmit = async (data) => {
    try {
      setSubmitLoading(true);

      console.log("Sending update:", data);

      await axiosClient.put(
        `/problem/update/${problemId}`,
        data
      );

      alert("Problem updated successfully!");

      navigate("/admin/update");
    } catch (err) {
      console.error(err);

      alert(
        `Error: ${
          err.response?.data?.message ||
          err.response?.data ||
          err.message
        }`
      );
    } finally {
      setSubmitLoading(false);
    }
  };


  // --------------------
  // Loading
  // --------------------

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }


  // --------------------
  // Error
  // --------------------

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="alert alert-error">
          <span>{error}</span>
        </div>
      </div>
    );
  }


  // --------------------
  // UI
  // --------------------

  return (
    <div className="container mx-auto p-6">

      <h1 className="text-3xl font-bold mb-6">
        Update Problem
      </h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6"
      >

        {/* =========================
            Basic Information
        ========================== */}

        <div className="card bg-base-100 shadow-lg p-6">

          <h2 className="text-xl font-semibold mb-4">
            Basic Information
          </h2>

          <div className="space-y-4">

            {/* Title */}

            <div className="form-control">

              <label className="label">
                <span className="label-text">
                  Title
                </span>
              </label>

              <input
                {...register("title")}
                className={`input input-bordered ${
                  errors.title ? "input-error" : ""
                }`}
              />

              {errors.title && (
                <span className="text-error mt-1">
                  {errors.title.message}
                </span>
              )}

            </div>


            {/* Description */}

            <div className="form-control">

              <label className="label">
                <span className="label-text">
                  Description
                </span>
              </label>

              <textarea
                {...register("description")}
                className={`textarea textarea-bordered h-32 ${
                  errors.description
                    ? "textarea-error"
                    : ""
                }`}
              />

              {errors.description && (
                <span className="text-error mt-1">
                  {errors.description.message}
                </span>
              )}

            </div>


            {/* Difficulty + Tag */}

            <div className="flex gap-4">

              <div className="form-control w-1/2">

                <label className="label">
                  <span className="label-text">
                    Difficulty
                  </span>
                </label>

                <select
                  {...register("difficulty")}
                  className={`select select-bordered ${
                    errors.difficulty
                      ? "select-error"
                      : ""
                  }`}
                >
                  <option value="easy">
                    Easy
                  </option>

                  <option value="medium">
                    Medium
                  </option>

                  <option value="hard">
                    Hard
                  </option>
                </select>

                {errors.difficulty && (
                  <span className="text-error mt-1">
                    {errors.difficulty.message}
                  </span>
                )}

              </div>


              <div className="form-control w-1/2">

                <label className="label">
                  <span className="label-text">
                    Tag
                  </span>
                </label>

                <select
                  {...register("tags")}
                  className={`select select-bordered ${
                    errors.tags ? "select-error" : ""
                  }`}
                >
                  <option value="array">
                    Array
                  </option>

                  <option value="linkedList">
                    Linked List
                  </option>

                  <option value="graph">
                    Graph
                  </option>

                  <option value="dp">
                    DP
                  </option>
                </select>

                {errors.tags && (
                  <span className="text-error mt-1">
                    {errors.tags.message}
                  </span>
                )}

              </div>

            </div>

          </div>

        </div>


        {/* =========================
            Test Cases
        ========================== */}

        <div className="card bg-base-100 shadow-lg p-6">

          <h2 className="text-xl font-semibold mb-4">
            Test Cases
          </h2>


          {/* Visible */}

          <div className="space-y-4 mb-8">

            <div className="flex justify-between items-center">

              <h3 className="font-medium">
                Visible Test Cases
              </h3>

              <button
                type="button"
                onClick={() =>
                  appendVisible({
                    input: "",
                    output: "",
                    explanation: "",
                  })
                }
                className="btn btn-sm btn-primary"
              >
                Add Visible Case
              </button>

            </div>


            {visibleFields.map((field, index) => (

              <div
                key={field.id}
                className="border p-4 rounded-lg space-y-2"
              >

                <div className="flex justify-between">

                  <h4 className="font-medium">
                    Test Case {index + 1}
                  </h4>

                  {visibleFields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeVisible(index)}
                      className="btn btn-xs btn-error"
                    >
                      Remove
                    </button>
                  )}

                </div>


                <input
                  {...register(
                    `visibleTestCases.${index}.input`
                  )}
                  placeholder="Input"
                  className={`input input-bordered w-full ${
                    errors.visibleTestCases?.[index]
                      ?.input
                      ? "input-error"
                      : ""
                  }`}
                />

                {errors.visibleTestCases?.[index]
                  ?.input && (
                  <span className="text-error">
                    {
                      errors.visibleTestCases[index]
                        .input.message
                    }
                  </span>
                )}


                <input
                  {...register(
                    `visibleTestCases.${index}.output`
                  )}
                  placeholder="Output"
                  className={`input input-bordered w-full ${
                    errors.visibleTestCases?.[index]
                      ?.output
                      ? "input-error"
                      : ""
                  }`}
                />

                {errors.visibleTestCases?.[index]
                  ?.output && (
                  <span className="text-error">
                    {
                      errors.visibleTestCases[index]
                        .output.message
                    }
                  </span>
                )}


                <textarea
                  {...register(
                    `visibleTestCases.${index}.explanation`
                  )}
                  placeholder="Explanation"
                  className={`textarea textarea-bordered w-full ${
                    errors.visibleTestCases?.[index]
                      ?.explanation
                      ? "textarea-error"
                      : ""
                  }`}
                />

                {errors.visibleTestCases?.[index]
                  ?.explanation && (
                  <span className="text-error">
                    {
                      errors.visibleTestCases[index]
                        .explanation.message
                    }
                  </span>
                )}

              </div>

            ))}

          </div>


          {/* Hidden */}

          <div className="space-y-4">

            <div className="flex justify-between items-center">

              <h3 className="font-medium">
                Hidden Test Cases
              </h3>

              <button
                type="button"
                onClick={() =>
                  appendHidden({
                    input: "",
                    output: "",
                  })
                }
                className="btn btn-sm btn-primary"
              >
                Add Hidden Case
              </button>

            </div>


            {hiddenFields.map((field, index) => (

              <div
                key={field.id}
                className="border p-4 rounded-lg space-y-2"
              >

                <div className="flex justify-between">

                  <h4 className="font-medium">
                    Test Case {index + 1}
                  </h4>

                  {hiddenFields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeHidden(index)}
                      className="btn btn-xs btn-error"
                    >
                      Remove
                    </button>
                  )}

                </div>


                <input
                  {...register(
                    `hiddenTestCases.${index}.input`
                  )}
                  placeholder="Input"
                  className={`input input-bordered w-full ${
                    errors.hiddenTestCases?.[index]
                      ?.input
                      ? "input-error"
                      : ""
                  }`}
                />

                {errors.hiddenTestCases?.[index]
                  ?.input && (
                  <span className="text-error">
                    {
                      errors.hiddenTestCases[index]
                        .input.message
                    }
                  </span>
                )}


                <input
                  {...register(
                    `hiddenTestCases.${index}.output`
                  )}
                  placeholder="Output"
                  className={`input input-bordered w-full ${
                    errors.hiddenTestCases?.[index]
                      ?.output
                      ? "input-error"
                      : ""
                  }`}
                />

                {errors.hiddenTestCases?.[index]
                  ?.output && (
                  <span className="text-error">
                    {
                      errors.hiddenTestCases[index]
                        .output.message
                    }
                  </span>
                )}

              </div>

            ))}

          </div>

        </div>


        {/* =========================
            Code Templates
        ========================== */}

        <div className="card bg-base-100 shadow-lg p-6">

          <h2 className="text-xl font-semibold mb-4">
            Code Templates
          </h2>


          <div className="space-y-8">

            {languages.map((language, index) => (

              <div
                key={language.value}
                className="space-y-3"
              >

                <h3 className="text-lg font-semibold">
                  {language.label}
                </h3>


                {/* Hidden language value */}

                <input
                  type="hidden"
                  {...register(
                    `startCode.${index}.language`
                  )}
                />

                <input
                  type="hidden"
                  {...register(
                    `referenceSolution.${index}.language`
                  )}
                />


                {/* Initial Code */}

                <div className="form-control">

                  <label className="label">
                    <span className="label-text">
                      Initial Code
                    </span>
                  </label>

                  <textarea
                    {...register(
                      `startCode.${index}.initialCode`
                    )}
                    className={`textarea textarea-bordered font-mono ${
                      errors.startCode?.[index]
                        ?.initialCode
                        ? "textarea-error"
                        : ""
                    }`}
                    rows={10}
                  />

                  {errors.startCode?.[index]
                    ?.initialCode && (
                    <span className="text-error mt-1">
                      {
                        errors.startCode[index]
                          .initialCode.message
                      }
                    </span>
                  )}

                </div>


                {/* Reference Solution */}

                <div className="form-control">

                  <label className="label">
                    <span className="label-text">
                      Reference Solution
                    </span>
                  </label>

                  <textarea
                    {...register(
                      `referenceSolution.${index}.completeCode`
                    )}
                    className={`textarea textarea-bordered font-mono ${
                      errors.referenceSolution?.[index]
                        ?.completeCode
                        ? "textarea-error"
                        : ""
                    }`}
                    rows={10}
                  />

                  {errors.referenceSolution?.[index]
                    ?.completeCode && (
                    <span className="text-error mt-1">
                      {
                        errors.referenceSolution[index]
                          .completeCode.message
                      }
                    </span>
                  )}

                </div>

              </div>

            ))}

          </div>

        </div>


        {/* =========================
            Submit
        ========================== */}

        <button
          type="submit"
          disabled={submitLoading}
          className="btn btn-primary w-full"
        >
          {submitLoading ? (
            <>
              <span className="loading loading-spinner"></span>
              Updating...
            </>
          ) : (
            "Update Problem"
          )}
        </button>

      </form>

    </div>
  );
}

export default AdminUpdateProblem;
