import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";

import { CATEGORIES, CATEGORIES_KEYS } from "../utils/categories";
import { Input } from "../components/Input";
import { Select } from "../components/Select";
import { Button } from "../components/Button";
import { Upload } from "../components/Upload";
import fileSvg from "../assets/file.svg"
import { api } from "../services/api";
import { AxiosError } from "axios";
import { string, z, ZodError } from "zod"
import { formatCurrency } from "../utils/formatCurrency";



const refundSchema = z.object({
    name: z.string().trim().min(3, { message: "Informe um nome claro" }),
    category: z.string().min(1, { message: "Informe a categoria" }),
    amount: z.coerce.number({ message: "Informe um valor válido." }).positive({ message: "O valor tem que ser superior a zero." })
})

export function Refund() {

    const navigate = useNavigate()
    const params = useParams<{ id: string }>()




    const [name, setName] = useState("")
    const [amount, setAmount] = useState("")
    const [category, setCategory] = useState("")
    const [filename, setFilename] = useState<File | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [fileUrl, setFileUrl] = useState<string | null>(null)



    async function onSubmit(e: React.FormEvent) {
        e.preventDefault()




        if (params.id) {
            return navigate(-1)
        }

        try {

            setIsLoading(true)

            if (!filename) {
                return alert("Selecione um arquivo de comprovante.")
            }
            const fileUploadForm = new FormData()
            fileUploadForm.append("file", filename)
            const response = await api.post("/uploads", fileUploadForm)




            const data = refundSchema.parse({
                name,
                category,
                amount: amount.replace(",", "."),
            }

            )
            console.log(filename)
            await api.post("/refunds", { ...data, filename: response.data.filename })
            navigate("/confirm", { state: { fromSubmit: true } })

        } catch (error) {
            console.log(error)
            if (error instanceof ZodError) {
                return alert(error.issues[0].message)
            }
            alert("Não foi possível realizar a solicitação.")
            if (error instanceof AxiosError) {
                return (error.response?.data.message)
            }

        } finally {
            setIsLoading(false)

        }



    }

    async function fetchRefund(id: string) {
        try {
            const { data } = await api.get<RefundApiResponse>(`/refunds/${id}`)
            console.log(data)

            setName(data.name)
            setCategory(data.category)
            setAmount(formatCurrency(data.amount))
            setFileUrl(data.filename)



        } catch (error) {
            console.log(error)

            if (error instanceof AxiosError) {
                return alert(error.response?.data.message)
            }
            alert("Não foi possível carregar")
        }
    }
    useEffect(() => {

        if (params.id) {
            fetchRefund(params.id)
        }

    }, [params.id])

    return (
        <form onSubmit={onSubmit} className="bg-gray-500 w-full rounded-xl flex flex-col p-10 gap-6 lg:min-w-[512px]">


            <header>
                <h1 className="text-xl font-bold text-gray-100">Solicitação de reembolso</h1>
                <p className="text-sm text-gray-200 mt-2 mb-4">Dados da despesa para solicitar reembolso.</p>
            </header>


            <Input legend="Nome da solicitação" required value={name} onChange={(e) => setName(e.target.value)} disabled={!!params.id} />

            <div className="flex gap-4">

                <Select legend="Categoria" value={category} onChange={(e) => setCategory(e.target.value)} disabled={!!params.id}>

                    {
                        CATEGORIES_KEYS.map((category) => (
                            <option key={category} value={category}>{CATEGORIES[category].name}  </option>
                        ))
                    }

                </Select>


                <Input legend="Valor" required value={amount} onChange={(e) => setAmount(e.target.value)} disabled={!!params.id} />

            </div>


            {
                (params.id && fileUrl) ? <a href={`http://localhost:3333/uploads/${fileUrl}`} target="_blank" className="text-sm text-green-100 font-semibold flex items-center justify-center gap-2 my-6 hover:opacity-70 transition ease-linear">
                    <img src={fileSvg} alt="ícone do arquivo" />
                    Abrir comprovante
                </a> : (<Upload filename={filename && filename.name} onChange={(e) => e.target.files && setFilename(e.target.files[0])} />
                )

            }


            <Button type="submit" isLoading={isLoading}>
                {params.id ? "Voltar" : "Enviar"}
            </Button>


        </form>

    )
}